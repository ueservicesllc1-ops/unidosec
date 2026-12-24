import { db, storage } from '../firebase';
import { isMedicalCampaign } from './medicalVerificationService';
import { collection, addDoc, serverTimestamp, DocumentReference, doc, updateDoc, setDoc, increment, getDoc, query, orderBy, limit, getDocs, arrayUnion, arrayRemove } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

import { CURRENT_TERMS_VERSION, TERMS_ACCEPTANCE_DECLARATION } from './termsService';

export interface MobilePhoneValidationResult {
    valid: boolean;
    cleaned: string;
    error?: string;
}

/**
 * Valida que el número ingresado sea un teléfono celular válido.
 * Acepta:
 * - Celular Ecuador local: 10 dígitos empezando con 09 (ej. 0991234567)
 * - Celular Ecuador con código de país: +593 9XXXXXXXX o 593 9XXXXXXXX
 * - Celular internacional con código de país: + seguido de 9 a 15 dígitos (excluyendo fijos de Ecuador)
 */
export const validateMobilePhone = (rawPhone: string): MobilePhoneValidationResult => {
    const trimmed = (rawPhone || '').trim();
    if (!trimmed) {
        return {
            valid: false,
            cleaned: '',
            error: 'El número de teléfono celular es obligatorio.'
        };
    }

    // Permitir solo dígitos, +, espacios, guiones, paréntesis y puntos al escribir
    if (!/^[+\d\s\-().]+$/.test(trimmed)) {
        return {
            valid: false,
            cleaned: '',
            error: 'El número de celular solo puede contener dígitos y símbolos de formato (+, espacios o guiones).'
        };
    }

    // Quitar separadores
    const cleaned = trimmed.replace(/[\s\-().]/g, '');

    // El signo + solo puede ir al inicio
    if (cleaned.indexOf('+', 1) !== -1) {
        return {
            valid: false,
            cleaned,
            error: 'Formato de número de celular inválido.'
        };
    }

    // Caso 1: Código de país Ecuador (+593 o 593)
    if (cleaned.startsWith('+593') || cleaned.startsWith('593')) {
        const match = cleaned.match(/^\+?5930?(9\d{8})$/);
        if (!match) {
            return {
                valid: false,
                cleaned,
                error: 'Para Ecuador (+593), ingresa un celular válido de 9 dígitos que empiece con 9 (ej: +593 99 123 4567).'
            };
        }
        const trailing8 = match[1].slice(1);
        if (/^(\d)\1{7}$/.test(trailing8)) {
            return {
                valid: false,
                cleaned,
                error: 'Ingresa un número de celular real y válido.'
            };
        }
        return { valid: true, cleaned: `+593${match[1]}` };
    }

    // Caso 2: Internacional con +
    if (cleaned.startsWith('+')) {
        if (!/^\+[1-9]\d{8,14}$/.test(cleaned)) {
            return {
                valid: false,
                cleaned,
                error: 'Ingresa un número de celular internacional válido con código de país (ej: +593 99 123 4567 o +1 305 123 4567).'
            };
        }
        const trailing8 = cleaned.slice(-8);
        if (/^(\d)\1{7}$/.test(trailing8)) {
            return {
                valid: false,
                cleaned,
                error: 'Ingresa un número de celular real y válido.'
            };
        }
        return { valid: true, cleaned };
    }

    // Caso 3: Celular local Ecuador (09XXXXXXXX)
    if (!/^09\d{8}$/.test(cleaned)) {
        return {
            valid: false,
            cleaned,
            error: 'Ingresa un número de celular válido de 10 dígitos que empiece con 09 (ej: 0991234567) o con código de país (+593).'
        };
    }

    const trailing8 = cleaned.slice(2);
    if (/^(\d)\1{7}$/.test(trailing8)) {
        return {
            valid: false,
            cleaned,
            error: 'Ingresa un número de celular real y válido.'
        };
    }

    return { valid: true, cleaned };
};

/**
 * Genera un enlace de WhatsApp (wa.me) a partir de un número celular guardado.
 */
export const formatWhatsAppUrl = (phone: string): string | null => {
    const cleaned = (phone || '').replace(/[\s\-().]/g, '');
    if (!cleaned) return null;
    if (/^09\d{8}$/.test(cleaned)) {
        return `https://wa.me/593${cleaned.slice(1)}`;
    }
    const digitsOnly = cleaned.replace(/^\+/, '');
    if (/^\d{9,15}$/.test(digitsOnly)) {
        return `https://wa.me/${digitsOnly}`;
    }
    return null;
};

export interface CampaignData {
    title: string;
    category: string;
    goal: number;
    description: string;
    beneficiary: string;
    organizer: {
        name: string;
        email: string;
        phone: string;
        city: string;
        address: string;
        uid?: string;
    };
    userId?: string;
    organizerId?: string;
    imageUrl?: string;
    videoUrl?: string;
    additionalImages?: string[];
    createdAt?: any;
    status?: 'active' | 'pending' | 'completed' | 'suspended' | 'cancelled' | string;
    suspendedAt?: any;
    suspensionReason?: string;
    cancelledAt?: any;
    cancellationReason?: string;
    refundSummary?: any;
    termsAccepted?: boolean;
    termsVersion?: string;
    termsAcceptedAt?: string;
    termsAcceptanceText?: string;
}

export interface Donation {
    id: string;
    amount: number;
    donorName: string;
    isAnonymous: boolean;
    createdAt: any; // Firestore Timestamp
}

export const uploadImage = async (file: File): Promise<string> => {
    try {
        const cleanFileName = file.name.replace(/[^a-z0-9.]/gi, '_').toLowerCase();
        const storageRef = ref(storage, `campaigns/${Date.now()}_${cleanFileName}`);
        const snapshot = await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(snapshot.ref);
        return downloadURL;
    } catch (error) {
        console.error("Error uploading image: ", error);
        throw error;
    }
};

export const createCampaign = async (data: CampaignData): Promise<string> => {
    try {
        const phoneCheck = validateMobilePhone(data.organizer?.phone || '');
        if (!phoneCheck.valid) {
            throw new Error(phoneCheck.error || 'Número de teléfono celular inválido.');
        }

        const sanitizedData: CampaignData = {
            ...data,
            organizer: {
                ...data.organizer,
                phone: phoneCheck.cleaned,
            },
        };

        const medicalRequired = isMedicalCampaign(sanitizedData.category);
        const docRef: DocumentReference = await addDoc(collection(db, "campaigns"), {
            ...sanitizedData,
            createdAt: serverTimestamp(),
            currentAmount: 0,
            donorCount: 0,
            status: 'pending',
            // Términos y Condiciones versionados
            termsAccepted: true,
            termsVersion: sanitizedData.termsVersion || CURRENT_TERMS_VERSION,
            termsAcceptedAt: sanitizedData.termsAcceptedAt || new Date().toISOString(),
            termsAcceptanceText: sanitizedData.termsAcceptanceText || TERMS_ACCEPTANCE_DECLARATION,
            // Verificación médica — obligatoria para categorías de salud
            medicalDocumentRequired: medicalRequired,
            medicalDocumentStatus: medicalRequired ? 'pending_upload' : 'not_required',
        });

        // Guardar también el teléfono celular en el perfil del usuario en Firestore
        const uid = sanitizedData.userId || sanitizedData.organizerId || sanitizedData.organizer?.uid;
        if (uid) {
            try {
                const userRef = doc(db, "users", uid);
                await setDoc(userRef, {
                    phone: phoneCheck.cleaned,
                    phoneUpdatedAt: serverTimestamp(),
                }, { merge: true });
            } catch (userUpdateError) {
                console.warn("Could not update user phone in Firestore:", userUpdateError);
            }
        }

        return docRef.id;
    } catch (error) {
        console.error("Error adding document: ", error);
        throw error;
    }
};

export const addDonation = async (campaignId: string, amount: number, donorName: string, isAnonymous: boolean): Promise<void> => {
    try {
        // 1. Add donation to subcollection
        const donationsRef = collection(db, "campaigns", campaignId, "donations");
        await addDoc(donationsRef, {
            amount: amount,
            donorName: isAnonymous ? "Anónimo" : donorName,
            isAnonymous: isAnonymous,
            createdAt: serverTimestamp(),
        });

        // 2. Update campaign totals
        const campaignRef = doc(db, "campaigns", campaignId);
        await updateDoc(campaignRef, {
            currentAmount: increment(amount),
            donorCount: increment(1)
        });

    } catch (error) {
        console.error("Error adding donation: ", error);
        throw error;
    }
};

export const getRecentDonations = async (campaignId: string): Promise<Donation[]> => {
    try {
        const donationsRef = collection(db, "campaigns", campaignId, "donations");
        const q = query(donationsRef, orderBy("createdAt", "desc"), limit(5));
        const querySnapshot = await getDocs(q);

        const donations: Donation[] = [];
        querySnapshot.forEach((doc) => {
            donations.push({ id: doc.id, ...doc.data() } as Donation);
        });

        return donations;
    } catch (error) {
        console.error("Error getting donations: ", error);
        return [];
    }
};

/**
 * Toggles a like on a campaign for a given user.
 * Uses arrayUnion/arrayRemove so each user can only like once.
 */
export const toggleCampaignLike = async (campaignId: string, userId: string, hasLiked: boolean): Promise<void> => {
    const campaignRef = doc(db, 'campaigns', campaignId);
    if (hasLiked) {
        // Remove like
        await updateDoc(campaignRef, {
            likedBy: arrayRemove(userId),
            likesCount: increment(-1)
        });
    } else {
        // Add like
        await updateDoc(campaignRef, {
            likedBy: arrayUnion(userId),
            likesCount: increment(1)
        });
    }
};

export const getCampaign = async (id: string): Promise<CampaignData | null> => {
    try {
        const docRef = doc(db, "campaigns", id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            return docSnap.data() as CampaignData;
        } else {
            console.log("No such document!");
            return null;
        }
    } catch (error) {
        console.error("Error getting document:", error);
        throw error;
    }
};
