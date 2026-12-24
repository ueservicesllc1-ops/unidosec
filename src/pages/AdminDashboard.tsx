import { useState, useEffect } from 'react';
import {
    LayoutDashboard,
    HeartHandshake,
    Users,
    Calculator,
    Megaphone,
    Settings,
    ChevronRight,
    Search,
    CheckCircle,
    XCircle,
    Eye,
    Trash2,
    RefreshCw,
    Edit3,
    Check,
    X,
    CheckCircle2,
    Plus,
    Coins,
    Landmark,
    Clock,
    Stethoscope,
    FileText,
    AlertTriangle,
    Download,
    MessageSquare,
    ShieldCheck,
    ShieldAlert,
    History,
    Send,
    FileCheck,
    Image as ImageIcon,
    Maximize2,
    Paperclip,
    Mail,
    Share2,
    ExternalLink,
    KeyRound,
    Copy,
    Phone,
    MapPin,
    MessageCircle,
} from 'lucide-react';
import { formatWhatsAppUrl } from '../services/campaignService';
import { ComplianceManagementView } from '../components/ComplianceManagementView';
import {
    sendCampaignApprovalEmail,
    buildApprovalInternalMessage,
    getEmailConfig,
    saveEmailConfig,
    sendTestGmailEmail,
    type CampaignShareLinks,
} from '../services/emailService';
import {
    getAllCampaigns,
    updateCampaignStatus,
    deleteCampaign,
    getAllDonations,
    getAllUsers,
    deleteUser,
    updateDonation,
    deleteDonation,
    addManualDonation,
    syncCampaignTotals
} from '../services/adminService';
import { getAllWithdrawalRequests, updateWithdrawalStatus, type WithdrawalRequest } from '../services/withdrawalService';
import {
    getAllMedicalCampaigns,
    updateVerificationDocumentStatus,
    updateMedicalDocumentStatus,
    getMedicalVerificationLog,
    type MedicalDocumentStatus,
    type VerificationDocType,
    type MedicalVerificationLog,
} from '../services/medicalVerificationService';
import {
    subscribeToAllConversations,
    subscribeToMessages,
    sendMessage,
    markConversationAsRead,
    updateConversationStatus,
    subscribeToAdminUnreadCount,
    createConversation,
    editMessage,
    deleteMessage,
    uploadMessageAttachment,
    type Conversation,
    type Message,
    type ConversationStatus,
    type MessageCategory,
} from '../services/messagingService';
import SendMessageButton, { MESSAGE_TEMPLATES } from '../components/SendMessageButton';
import { timeAgo, sendSystemNotification } from '../services/notificationService';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [adminUnreadCount, setAdminUnreadCount] = useState(0);
    const [stats, setStats] = useState({
        totalRaised: 0,
        donationsCount: 0,
        usersCount: 0,
        activeCampaigns: 0
    });
    const [loadingStats, setLoadingStats] = useState(true);

    const fetchStats = async () => {
        setLoadingStats(true);
        try {
            const [campaigns, donations, users] = await Promise.all([
                getAllCampaigns(),
                getAllDonations(),
                getAllUsers()
            ]);

            const totalRaised = campaigns.reduce((acc: number, curr: any) => acc + (curr.currentAmount || 0), 0);

            setStats({
                totalRaised,
                donationsCount: donations.length,
                usersCount: users.length,
                activeCampaigns: campaigns.filter((c: any) => c.status === 'active' || c.status === 'approved').length
            });
        } catch (error) {
            console.error("Error fetching stats:", error);
        } finally {
            setLoadingStats(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);

    // Suscripción al contador de mensajes sin leer del admin
    useEffect(() => {
        const unsub = subscribeToAdminUnreadCount(setAdminUnreadCount);
        return () => unsub();
    }, []);

    const sidebarItems = [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'donations', label: 'Donaciones', icon: HeartHandshake },
        { id: 'users', label: 'Usuarios', icon: Users },
        { id: 'withdrawals', label: 'Retiros', icon: Landmark },
        { id: 'medical', label: 'Verificación de Documentos', icon: FileCheck },
        { id: 'messages', label: 'Mensajes', icon: MessageSquare, badge: adminUnreadCount },
        { id: 'accounting', label: 'Contabilidad', icon: Calculator },
        { id: 'compliance', label: 'Cumplimiento y Conducta', icon: ShieldAlert },
        { id: 'campaigns', label: 'Campañas', icon: Megaphone },
        { id: 'settings', label: 'Configuración', icon: Settings },
    ];

    const renderContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return <DashboardView stats={stats} loading={loadingStats} onRefresh={fetchStats} />;
            case 'donations':
                return <DonationsView />;
            case 'users':
                return <UsersView />;
            case 'withdrawals':
                return <WithdrawalsView />;
            case 'medical':
                return <MedicalVerificationView />;
            case 'messages':
                return <AdminMessagesView />;
            case 'accounting':
                return <AccountingView />;
            case 'compliance':
                return <ComplianceManagementView />;
            case 'campaigns':
                return <CampaignsView onOpenSettings={() => setActiveTab('settings')} />;
            case 'settings':
                return <SettingsView />;
            default:
                return <div className="p-8 text-center text-gray-500 italic text-xl">Selecciona una sección del panel lateral.</div>;
        }
    };

    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden">
            {/* Sidebar */}
            <aside className="w-64 bg-slate-900 text-white flex flex-col shadow-2xl z-20 transition-all duration-300">
                <div className="p-6 border-b border-slate-800 flex items-center space-x-3">
                    <div className="bg-primary/20 p-2 rounded-lg">
                        <Settings className="w-6 h-6 text-primary" />
                    </div>
                    <h2 className="text-xl font-bold tracking-tight">Admin Panel</h2>
                </div>

                <nav className="flex-1 overflow-y-auto py-6 px-3">
                    <ul className="space-y-1">
                        {sidebarItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = activeTab === item.id;
                            return (
                                <li key={item.id}>
                                    <button
                                        onClick={() => setActiveTab(item.id)}
                                        className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group ${isActive
                                            ? 'bg-primary text-white shadow-lg shadow-primary/20'
                                            : 'text-slate-400 hover:text-white hover:bg-slate-800'
                                            }`}
                                    >
                                        <div className="flex items-center space-x-3">
                                            <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'group-hover:text-primary transition-colors'}`} />
                                            <span className="font-medium">{item.label}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {(item as any).badge > 0 && (
                                                <span className="bg-red-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                                                    {(item as any).badge > 99 ? '99+' : (item as any).badge}
                                                </span>
                                            )}
                                            {isActive && <ChevronRight className="w-4 h-4" />}
                                        </div>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                <div className="p-6 border-t border-slate-800">
                    <div className="flex items-center space-x-3 bg-slate-800/50 p-3 rounded-xl">
                        <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center font-bold text-white shadow-sm">
                            AD
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-sm font-bold truncate">Admin</p>
                            <p className="text-xs text-slate-500 truncate">ueservicesllc1@gmail.com</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col overflow-hidden">
                <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-8 shadow-sm z-10">
                    <h1 className="text-xl font-bold text-gray-800 capitalize">{activeTab}</h1>
                    <div className="flex items-center space-x-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Global Search..."
                                className="pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all w-64"
                            />
                        </div>
                        <button className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                            <Megaphone className="w-5 h-5" />
                        </button>
                    </div>
                </header>

                <section className="flex-1 overflow-y-auto p-8">
                    {renderContent()}
                </section>
            </main>
        </div>
    );
};

/* --- Sub-Views --- */

const DashboardView = ({ stats, loading, onRefresh }: any) => (
    <div className="space-y-6">
        <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-bold text-gray-800">Resumen Estadístico</h3>
            <button onClick={onRefresh} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                <RefreshCw className={`w-4 h-4 text-gray-400 ${loading ? 'animate-spin' : ''}`} />
            </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
                { label: 'Total Recaudado', value: `$${stats.totalRaised.toLocaleString()}`, color: 'bg-emerald-500', icon: HeartHandshake },
                { label: 'Donaciones Totales', value: stats.donationsCount.toLocaleString(), color: 'bg-blue-500', icon: Calculator },
                { label: 'Usuarios Registrados', value: stats.usersCount.toLocaleString(), color: 'bg-purple-500', icon: Users },
                { label: 'Campañas Activas', value: stats.activeCampaigns.toLocaleString(), color: 'bg-amber-500', icon: Megaphone },
            ].map((stat, i) => (
                <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-4">
                        <div className={`${stat.color} p-3 rounded-xl text-white shadow-lg`}>
                            <stat.icon className="w-6 h-6" />
                        </div>
                        {loading && <RefreshCw className="w-4 h-4 text-gray-300 animate-spin" />}
                    </div>
                    <p className="text-sm font-medium text-gray-500">{stat.label}</p>
                    <p className="text-2xl font-black text-gray-900">{stat.value}</p>
                </div>
            ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-gray-800">Crecimiento de Donaciones</h3>
                    <span className="text-xs text-gray-400 italic">Datos en tiempo real</span>
                </div>
                <div className="h-48 flex items-center justify-center border-2 border-dashed border-gray-100 rounded-xl bg-gray-50">
                    <p className="text-gray-400 text-sm">Gráfico de tendencias próximamente</p>
                </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="font-bold text-gray-800 mb-6">Próximos Pasos</h3>
                <div className="space-y-4">
                    <div className="p-4 bg-primary/5 border border-primary/10 rounded-xl">
                        <p className="text-sm font-bold text-primary mb-1">Verificar Campañas</p>
                        <p className="text-xs text-gray-600">Revisa las campañas pendientes en la pestaña de Campañas.</p>
                    </div>
                    <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl">
                        <p className="text-sm font-bold text-amber-700 mb-1">Alertas de Seguridad</p>
                        <p className="text-xs text-gray-600">No hay reportes de campañas sospechosas hoy.</p>
                    </div>
                </div>
            </div>
        </div>
    </div>
);

const CampaignsView = ({ onOpenSettings }: { onOpenSettings?: () => void }) => {
    const [campaigns, setCampaigns] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'active' | 'hidden'>('all');
    const [showDonationModal, setShowDonationModal] = useState(false);
    const [selectedCampaign, setSelectedCampaign] = useState<any>(null);
    const [reviewCampaign, setReviewCampaign] = useState<any>(null);
    const [approvingId, setApprovingId] = useState<string | null>(null);
    const [sendingEmailId, setSendingEmailId] = useState<string | null>(null);
    const [approvalResultModal, setApprovalResultModal] = useState<{
        campaign: any;
        emailOk: boolean;
        emailTo?: string;
        emailError?: string;
        emailCode?: string;
        shareLinks: CampaignShareLinks;
    } | null>(null);

    const fetchData = async () => {
        setLoading(true);
        try {
            const data = await getAllCampaigns();
            setCampaigns(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSync = async (id: string) => {
        try {
            await syncCampaignTotals(id);
            alert("Totales sincronizados correctamente basados en la lista de donaciones.");
            fetchData();
        } catch (error) {
            alert("Error al sincronizar");
        }
    };

    const handleStatus = async (camp: any, status: any) => {
        const actionName = status === 'approved' ? 'APROBAR y hacer visible' : status === 'hidden' ? 'OCULTAR' : status;
        if (!confirm(`¿Estás seguro de ${actionName} la campaña "${camp.title}"?`)) return;
        if (status === 'approved') {
            setApprovingId(camp.id);
        }
        try {
            await updateCampaignStatus(camp.id, status);
            if (status === 'approved') {
                const recipientId = camp.organizerId || camp.userId || (camp.organizer as any)?.uid || camp.organizer?.email;
                const organizerEmail = camp.organizer?.email || '';
                const organizerName = camp.organizer?.name || 'Organizador';

                // 1. Notificación en la campana del usuario
                if (recipientId) {
                    await sendSystemNotification.campaignApproved(recipientId, camp.id, camp.title, organizerEmail).catch(console.error);
                }

                // 2. Mensaje interno automático con los enlaces de redes sociales
                const internalMsg = buildApprovalInternalMessage(organizerName, camp.title, camp.id);
                if (recipientId || organizerEmail) {
                    await createConversation({
                        userId: recipientId || organizerEmail,
                        userEmail: organizerEmail,
                        userName: organizerName,
                        campaignId: camp.id,
                        campaignTitle: camp.title,
                        subject: internalMsg.subject,
                        category: 'Campaña',
                        firstMessage: internalMsg.message,
                        adminId: 'admin',
                        adminName: 'Administración Unidos EC',
                    }).catch(console.error);
                }

                // 3. Envío de correo electrónico automático por Gmail (App Password) con botones de redes sociales
                const emailRes = await sendCampaignApprovalEmail(camp);

                setApprovalResultModal({
                    campaign: camp,
                    emailOk: emailRes.ok,
                    emailTo: emailRes.to || organizerEmail,
                    emailError: emailRes.error,
                    emailCode: emailRes.code,
                    shareLinks: emailRes.shareLinks,
                });
            }
            fetchData();
        } catch (error) {
            alert("Error al actualizar");
        } finally {
            setApprovingId(null);
        }
    };

    const handleSendApprovalEmail = async (camp: any) => {
        const organizerEmail = camp.organizer?.email || '';
        const organizerName = camp.organizer?.name || 'Organizador';

        if (!organizerEmail) {
            alert(`La campaña "${camp.title}" no tiene un correo electrónico de organizador registrado.`);
            return;
        }

        const alreadySentNote = camp.approvalEmailSent
            ? '\n\n(Nota: Ya se había enviado un correo anteriormente, pero puedes reenviarlo si deseas).'
            : '';

        if (
            !confirm(
                `¿Deseas enviar el correo de "¡Tu campaña fue aprobada!" con los botones para compartir en redes sociales a ${organizerName} (${organizerEmail})?${alreadySentNote}`
            )
        ) {
            return;
        }

        setSendingEmailId(camp.id);
        try {
            const recipientId = camp.organizerId || camp.userId || (camp.organizer as any)?.uid || organizerEmail;

            // Enviar también notificación en la plataforma
            if (recipientId) {
                await sendSystemNotification
                    .campaignApproved(recipientId, camp.id, camp.title, organizerEmail)
                    .catch(console.error);
            }

            // Enviar correo electrónico por Gmail con los links de redes sociales
            const emailRes = await sendCampaignApprovalEmail(camp);

            setApprovalResultModal({
                campaign: camp,
                emailOk: emailRes.ok,
                emailTo: emailRes.to || organizerEmail,
                emailError: emailRes.error,
                emailCode: emailRes.code,
                shareLinks: emailRes.shareLinks,
            });

            fetchData();
        } catch (error) {
            alert('Error al enviar el correo de aprobación.');
        } finally {
            setSendingEmailId(null);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("¿ESTÁS SEGURO? Esta acción no se puede deshacer.")) return;
        try {
            await deleteCampaign(id);
            fetchData();
        } catch (error) {
            alert("Error al eliminar");
        }
    };

    const handleSyncAll = async () => {
        if (!confirm("Esto recalculará los totales de TODAS las campañas basándose en las donaciones reales. ¿Continuar?")) return;
        setLoading(true);
        try {
            let count = 0;
            for (const camp of campaigns) {
                await syncCampaignTotals(camp.id);
                count++;
            }
            alert(`Éxito: Se han sincronizado ${count} campañas.`);
            fetchData();
        } catch (error) {
            alert("Error en la sincronización masiva");
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="flex justify-center items-center py-20"><RefreshCw className="animate-spin text-primary" /></div>;

    const pendingCount = campaigns.filter(c => c.status === 'pending').length;
    const activeCount = campaigns.filter(c => c.status === 'active' || c.status === 'approved').length;
    const hiddenCount = campaigns.filter(c => c.status === 'hidden').length;

    const filteredCampaigns = campaigns.filter(camp => {
        if (filterStatus === 'pending') return camp.status === 'pending';
        if (filterStatus === 'active') return camp.status === 'active' || camp.status === 'approved';
        if (filterStatus === 'hidden') return camp.status === 'hidden';
        return true;
    });

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                    <button
                        onClick={() => setFilterStatus('all')}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-sm ${
                            filterStatus === 'all'
                                ? 'bg-slate-900 text-white shadow-slate-900/20'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        Todas ({campaigns.length})
                    </button>
                    <button
                        onClick={() => setFilterStatus('pending')}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm ${
                            filterStatus === 'pending'
                                ? 'bg-amber-600 text-white shadow-amber-600/20'
                                : 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200'
                        }`}
                    >
                        <Clock className="w-3.5 h-3.5" />
                        Pendientes de Aprobación
                        {pendingCount > 0 && (
                            <span className="bg-red-500 text-white text-[10px] font-black px-1.5 py-0.2 rounded-full ml-0.5">
                                {pendingCount}
                            </span>
                        )}
                    </button>
                    <button
                        onClick={() => setFilterStatus('active')}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-sm ${
                            filterStatus === 'active'
                                ? 'bg-green-600 text-white shadow-green-600/20'
                                : 'bg-green-50 text-green-700 hover:bg-green-100'
                        }`}
                    >
                        Aprobadas / Activas ({activeCount})
                    </button>
                    <button
                        onClick={() => setFilterStatus('hidden')}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-sm ${
                            filterStatus === 'hidden'
                                ? 'bg-slate-700 text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                    >
                        Ocultas ({hiddenCount})
                    </button>
                    <button 
                        onClick={handleSyncAll}
                        className="bg-red-600 text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow-sm hover:bg-red-700 transition-colors flex items-center space-x-1.5 ml-2"
                        title="Recalcular totales basados en donaciones reales"
                    >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Reparar Totales</span>
                    </button>
                </div>
                <button onClick={fetchData} className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50"><RefreshCw className="w-4 h-4 text-gray-500" /></button>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 text-gray-500 text-[11px] uppercase tracking-wider font-bold">
                        <tr>
                            <th className="px-6 py-4">Campaña</th>
                            <th className="px-6 py-4">Organizador</th>
                            <th className="px-6 py-4">Estado</th>
                            <th className="px-6 py-4">Recaudado / Meta</th>
                            <th className="px-6 py-4 text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {filteredCampaigns.length === 0 && (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-gray-400 text-sm">
                                    No hay campañas en esta sección.
                                </td>
                            </tr>
                        )}
                        {filteredCampaigns.map((camp) => (
                            <tr key={camp.id} className="hover:bg-gray-50/50 transition-colors group">
                                <td className="px-6 py-4">
                                    <div className="flex items-center space-x-3">
                                        <div className="w-12 h-10 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                                            {camp.imageUrl ? (
                                                <img src={camp.imageUrl} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full bg-primary/20 flex items-center justify-center"><Megaphone className="w-4 h-4 text-primary" /></div>
                                            )}
                                        </div>
                                        <div className="max-w-[200px]">
                                            <button
                                                type="button"
                                                onClick={() => setReviewCampaign(camp)}
                                                className="text-left text-sm font-bold text-gray-900 hover:text-primary truncate block max-w-full transition-colors"
                                                title="Ver detalles de la campaña para aprobación"
                                            >
                                                {camp.title}
                                            </button>
                                            <p className="text-xs text-gray-500">{camp.category}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <p className="text-sm font-medium text-gray-900 truncate uppercase">{camp.organizer?.name}</p>
                                    <p className="text-xs text-gray-500 truncate max-w-[180px]" title={camp.organizer?.email}>
                                        {camp.organizer?.email || camp.organizer?.city}
                                    </p>
                                    {camp.organizer?.phone ? (
                                        <a
                                            href={`tel:${camp.organizer.phone}`}
                                            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-900 mt-0.5"
                                            title="Teléfono celular del organizador"
                                        >
                                            <Phone className="w-3 h-3 shrink-0" />
                                            <span>{camp.organizer.phone}</span>
                                        </a>
                                    ) : (
                                        <p className="text-[11px] text-gray-400 italic mt-0.5">Sin celular</p>
                                    )}
                                    {camp.organizer?.email && camp.organizer?.city && (
                                        <p className="text-[10px] text-gray-400">{camp.organizer?.city}</p>
                                    )}
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                                        camp.status === 'pending'
                                            ? 'bg-amber-100 text-amber-800 border border-amber-300'
                                            : camp.status === 'active' || camp.status === 'approved'
                                            ? 'bg-green-100 text-green-700'
                                            : 'bg-gray-100 text-gray-700'
                                    }`}>
                                        {camp.status === 'pending' ? (
                                            <>
                                                <Clock className="w-3 h-3 mr-1 text-amber-600" />
                                                Pendiente (24h)
                                            </>
                                        ) : camp.status === 'active' || camp.status === 'approved' ? (
                                            <>
                                                <CheckCircle2 className="w-3 h-3 mr-1 text-green-600" />
                                                Aprobada
                                            </>
                                        ) : (
                                            camp.status || 'activa'
                                        )}
                                    </span>
                                </td>
                                <td className="px-6 py-4 font-bold text-sm">
                                    ${camp.currentAmount?.toLocaleString()} / ${camp.goal?.toLocaleString()}
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex items-center justify-end space-x-1">
                                        <button
                                            onClick={() => setReviewCampaign(camp)}
                                            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-bold transition flex items-center gap-1 mr-1"
                                            title="Ver detalles completos y teléfono celular para aprobar"
                                        >
                                            <FileText className="w-3.5 h-3.5" />
                                            Detalles
                                        </button>
                                        {camp.status === 'pending' && (
                                            <button
                                                onClick={() => handleStatus(camp, 'approved')}
                                                disabled={approvingId === camp.id}
                                                className="px-2.5 py-1 bg-green-600 hover:bg-green-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1 shadow-sm mr-1 disabled:opacity-50"
                                                title="Aprobar campaña y enviar correo con enlaces de redes sociales"
                                            >
                                                {approvingId === camp.id ? (
                                                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                                ) : (
                                                    <CheckCircle className="w-3.5 h-3.5" />
                                                )}
                                                {approvingId === camp.id ? 'Aprobando...' : 'Aprobar'}
                                            </button>
                                        )}
                                        <button
                                            onClick={() => handleSendApprovalEmail(camp)}
                                            disabled={sendingEmailId === camp.id}
                                            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 shadow-sm mr-1 disabled:opacity-50 ${
                                                camp.approvalEmailSent
                                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                                                    : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                                            }`}
                                            title={
                                                camp.approvalEmailSent
                                                    ? `Correo de aprobación ya enviado a ${camp.organizer?.email || 'organizador'} (clic para reenviar)`
                                                    : `Enviar correo de campaña aprobada y links de redes sociales a ${camp.organizer?.email || 'organizador'}`
                                            }
                                        >
                                            {sendingEmailId === camp.id ? (
                                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                            ) : (
                                                <Mail className="w-3.5 h-3.5" />
                                            )}
                                            <span>
                                                {sendingEmailId === camp.id
                                                    ? 'Enviando...'
                                                    : camp.approvalEmailSent
                                                    ? 'Correo Enviado ✓'
                                                    : 'Enviar Correo'}
                                            </span>
                                        </button>
                                        <SendMessageButton
                                            userId={camp.organizerId || camp.userId || (camp.organizer as any)?.uid || camp.organizer?.email || ''}
                                            userEmail={camp.organizer?.email || ''}
                                            userName={camp.organizer?.name || 'Organizador'}
                                            campaignId={camp.id}
                                            campaignTitle={camp.title}
                                            preselectedCategory="Campaña"
                                            buttonLabel=""
                                            buttonClass="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                                        />
                                        <button
                                            onClick={() => {
                                                setSelectedCampaign(camp);
                                                setShowDonationModal(true);
                                            }}
                                            className="p-2 text-primary hover:bg-primary/5 rounded-lg transition-colors"
                                            title="Añadir Fondos"
                                        >
                                            <Plus className="w-4 h-4" />
                                        </button>
                                        <Link to={`/campaign/${camp.id}`} target="_blank" className="p-2 text-gray-400 hover:text-primary transition-colors hover:bg-primary/5 rounded-lg" title="Ver"><Eye className="w-4 h-4" /></Link>
                                        <button
                                            onClick={() => handleSync(camp.id)}
                                            className="p-2 text-gray-400 hover:text-blue-500 transition-colors hover:bg-blue-50 rounded-lg"
                                            title="Sincronizar Totales"
                                        >
                                            <RefreshCw className="w-4 h-4" />
                                        </button>
                                        {camp.status !== 'pending' && (
                                            <button onClick={() => handleStatus(camp, 'approved')} className="p-2 text-gray-400 hover:text-green-500 transition-colors hover:bg-green-50 rounded-lg" title="Aprobar"><CheckCircle className="w-4 h-4" /></button>
                                        )}
                                        <button onClick={() => handleStatus(camp, 'hidden')} className="p-2 text-gray-400 hover:text-amber-500 transition-colors hover:bg-amber-50 rounded-lg" title="Ocultar"><XCircle className="w-4 h-4" /></button>
                                        <button onClick={() => handleDelete(camp.id)} className="p-2 text-gray-400 hover:text-red-500 transition-colors hover:bg-red-50 rounded-lg" title="Eliminar"><Trash2 className="w-4 h-4" /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showDonationModal && selectedCampaign && (
                <ManualDonationModal
                    campaign={selectedCampaign}
                    onClose={() => {
                        setShowDonationModal(false);
                        setSelectedCampaign(null);
                    }}
                    onSuccess={() => {
                        setShowDonationModal(false);
                        setSelectedCampaign(null);
                        fetchData();
                    }}
                />
            )}

            {/* Modal de Detalles de Campaña para Revisión y Aprobación */}
            {reviewCampaign && (() => {
                const orgPhone = reviewCampaign.organizer?.phone || '';
                const waUrl = orgPhone ? formatWhatsAppUrl(orgPhone) : null;
                return (
                    <div
                        className="fixed inset-0 z-[240] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
                        onClick={(e) => e.target === e.currentTarget && setReviewCampaign(null)}
                    >
                        <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col border border-gray-100">
                            {/* Header */}
                            <div className="bg-slate-900 px-6 py-5 text-white flex items-start justify-between gap-4">
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                                            reviewCampaign.status === 'pending'
                                                ? 'bg-amber-400 text-amber-950'
                                                : reviewCampaign.status === 'active' || reviewCampaign.status === 'approved'
                                                ? 'bg-emerald-500 text-white'
                                                : 'bg-slate-600 text-slate-100'
                                        }`}>
                                            {reviewCampaign.status === 'pending' ? 'Pendiente de Aprobación' : reviewCampaign.status === 'approved' || reviewCampaign.status === 'active' ? 'Aprobada' : reviewCampaign.status}
                                        </span>
                                        <span className="text-xs text-slate-300 font-semibold">{reviewCampaign.category}</span>
                                    </div>
                                    <h3 className="text-lg font-black leading-snug">{reviewCampaign.title}</h3>
                                </div>
                                <button
                                    onClick={() => setReviewCampaign(null)}
                                    className="p-1.5 hover:bg-white/10 rounded-full transition shrink-0"
                                >
                                    <X className="w-5 h-5 text-white" />
                                </button>
                            </div>

                            {/* Body */}
                            <div className="p-6 overflow-y-auto space-y-5 flex-1">
                                {/* Datos del Organizador + Teléfono Celular */}
                                <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-3">
                                    <div className="flex items-center justify-between flex-wrap gap-2">
                                        <h4 className="text-xs font-black uppercase tracking-wider text-emerald-900">
                                            Datos de Contacto del Organizador
                                        </h4>
                                        {reviewCampaign.termsAccepted && (
                                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-white px-2.5 py-0.5 rounded-full border border-emerald-200">
                                                <ShieldCheck className="w-3.5 h-3.5" />
                                                Términos {reviewCampaign.termsVersion || 'aceptados'}
                                            </span>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                                        <div className="bg-white rounded-xl p-3 border border-emerald-100">
                                            <p className="text-[11px] font-bold uppercase text-gray-400">Nombre completo</p>
                                            <p className="font-bold text-gray-900 mt-0.5">{reviewCampaign.organizer?.name || '—'}</p>
                                        </div>

                                        <div className="bg-white rounded-xl p-3 border-2 border-emerald-300 shadow-sm">
                                            <p className="text-[11px] font-bold uppercase text-emerald-700 flex items-center gap-1">
                                                <Phone className="w-3.5 h-3.5" />
                                                Teléfono Celular
                                            </p>
                                            {orgPhone ? (
                                                <div className="mt-1 flex items-center justify-between gap-2 flex-wrap">
                                                    <a
                                                        href={`tel:${orgPhone}`}
                                                        className="font-black text-base text-gray-900 hover:text-primary transition"
                                                    >
                                                        {orgPhone}
                                                    </a>
                                                    <div className="flex items-center gap-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                navigator.clipboard.writeText(orgPhone);
                                                                alert('Teléfono celular copiado al portapapeles.');
                                                            }}
                                                            className="p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 transition"
                                                            title="Copiar teléfono"
                                                        >
                                                            <Copy className="w-3.5 h-3.5" />
                                                        </button>
                                                        {waUrl && (
                                                            <a
                                                                href={waUrl}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs font-bold transition"
                                                                title="Contactar por WhatsApp"
                                                            >
                                                                <MessageCircle className="w-3.5 h-3.5" />
                                                                WhatsApp
                                                            </a>
                                                        )}
                                                    </div>
                                                </div>
                                            ) : (
                                                <p className="text-xs text-red-600 font-semibold mt-1">No registrado</p>
                                            )}
                                        </div>

                                        <div className="bg-white rounded-xl p-3 border border-emerald-100">
                                            <p className="text-[11px] font-bold uppercase text-gray-400">Correo electrónico</p>
                                            <p className="font-semibold text-gray-800 mt-0.5 break-all">{reviewCampaign.organizer?.email || '—'}</p>
                                        </div>

                                        <div className="bg-white rounded-xl p-3 border border-emerald-100">
                                            <p className="text-[11px] font-bold uppercase text-gray-400">Ciudad</p>
                                            <p className="font-semibold text-gray-800 mt-0.5 flex items-center gap-1">
                                                <MapPin className="w-3.5 h-3.5 text-gray-400" />
                                                {reviewCampaign.organizer?.city || '—'}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Imagen y Métricas */}
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-start">
                                    {reviewCampaign.imageUrl && (
                                        <div className="sm:col-span-1 rounded-2xl overflow-hidden border border-gray-200 bg-gray-50 aspect-video sm:aspect-square">
                                            <img src={reviewCampaign.imageUrl} alt={reviewCampaign.title} className="w-full h-full object-cover" />
                                        </div>
                                    )}
                                    <div className={`${reviewCampaign.imageUrl ? 'sm:col-span-2' : 'sm:col-span-3'} space-y-3`}>
                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                                                <p className="text-[11px] font-bold uppercase text-gray-400">Meta solicitada</p>
                                                <p className="text-lg font-black text-gray-900">${(reviewCampaign.goal || 0).toLocaleString()}</p>
                                            </div>
                                            <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                                                <p className="text-[11px] font-bold uppercase text-gray-400">Recaudado actual</p>
                                                <p className="text-lg font-black text-emerald-700">${(reviewCampaign.currentAmount || 0).toLocaleString()}</p>
                                            </div>
                                        </div>
                                        <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-100">
                                            <p className="text-[11px] font-bold uppercase text-gray-400 mb-1">Historia / Descripción</p>
                                            <p className="text-sm text-gray-700 whitespace-pre-line leading-relaxed max-h-48 overflow-y-auto">
                                                {reviewCampaign.description || 'Sin descripción.'}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {reviewCampaign.additionalImages && reviewCampaign.additionalImages.length > 0 && (
                                    <div>
                                        <p className="text-xs font-bold uppercase text-gray-400 mb-2">Galería adjunta ({reviewCampaign.additionalImages.length})</p>
                                        <div className="grid grid-cols-4 gap-2">
                                            {reviewCampaign.additionalImages.map((imgUrl: string, idx: number) => (
                                                <a key={idx} href={imgUrl} target="_blank" rel="noopener noreferrer" className="aspect-square rounded-xl overflow-hidden border border-gray-200 block">
                                                    <img src={imgUrl} alt={`Galería ${idx + 1}`} className="w-full h-full object-cover hover:scale-105 transition" />
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Footer */}
                            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between flex-wrap gap-3">
                                <Link
                                    to={`/campaign/${reviewCampaign.id}`}
                                    target="_blank"
                                    className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-600 hover:text-primary transition"
                                >
                                    <ExternalLink className="w-4 h-4" />
                                    Abrir página pública
                                </Link>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setReviewCampaign(null)}
                                        className="px-4 py-2 rounded-xl bg-white border border-gray-200 text-gray-700 text-xs font-bold hover:bg-gray-100 transition"
                                    >
                                        Cerrar
                                    </button>
                                    {reviewCampaign.status !== 'hidden' && (
                                        <button
                                            type="button"
                                            onClick={async () => {
                                                const target = reviewCampaign;
                                                setReviewCampaign(null);
                                                await handleStatus(target, 'hidden');
                                            }}
                                            className="px-4 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold transition flex items-center gap-1.5"
                                        >
                                            <XCircle className="w-4 h-4" />
                                            Ocultar
                                        </button>
                                    )}
                                    {reviewCampaign.status !== 'approved' && reviewCampaign.status !== 'active' && (
                                        <button
                                            type="button"
                                            disabled={approvingId === reviewCampaign.id}
                                            onClick={async () => {
                                                const target = reviewCampaign;
                                                setReviewCampaign(null);
                                                await handleStatus(target, 'approved');
                                            }}
                                            className="px-5 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                                        >
                                            <CheckCircle className="w-4 h-4" />
                                            Aprobar Campaña
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })()}

            {/* Modal de Confirmación de Aprobación + Correo y Links de Redes Sociales */}
            {approvalResultModal && (
                <div
                    className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
                    onClick={(e) => e.target === e.currentTarget && setApprovalResultModal(null)}
                >
                    <div className="bg-white rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto border border-gray-100">
                        <div className="bg-gradient-to-r from-emerald-600 to-green-700 p-6 text-white flex items-start justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
                                    <CheckCircle2 className="w-7 h-7 text-white" />
                                </div>
                                <div>
                                    <span className="inline-block text-[11px] font-black uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full mb-1">
                                        Campaña Aprobada y Publicada
                                    </span>
                                    <h3 className="text-lg font-black leading-snug">
                                        {approvalResultModal.campaign.title}
                                    </h3>
                                </div>
                            </div>
                            <button
                                onClick={() => setApprovalResultModal(null)}
                                className="p-1.5 hover:bg-white/20 rounded-full transition"
                            >
                                <X className="w-5 h-5 text-white" />
                            </button>
                        </div>

                        <div className="p-6 space-y-5">
                            {/* Estado del correo electrónico */}
                            {approvalResultModal.emailOk ? (
                                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start gap-3">
                                    <Mail className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                                    <div className="text-xs text-emerald-900 space-y-1">
                                        <p className="font-black text-sm text-emerald-950">
                                            ✅ Correo electrónico enviado automáticamente por Gmail
                                        </p>
                                        <p>
                                            Se envió el aviso de aprobación con todos los botones de redes sociales a:{' '}
                                            <strong>{approvalResultModal.emailTo}</strong> y también se dejó copia en sus Mensajes internos.
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl space-y-3">
                                    <div className="flex items-start gap-3">
                                        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                                        <div className="text-xs text-amber-900 space-y-1">
                                            <p className="font-black text-sm text-amber-950">
                                                Campaña aprobada (Notificación interna enviada, correo pendiente)
                                            </p>
                                            <p>
                                                {approvalResultModal.emailError ||
                                                    'Para que el correo se envíe solo desde tu Gmail, configura tu Contraseña de Aplicación (App Password de 16 letras) en la pestaña Configuración.'}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap gap-2 pt-1">
                                        {onOpenSettings && (
                                            <button
                                                onClick={() => {
                                                    setApprovalResultModal(null);
                                                    onOpenSettings();
                                                }}
                                                className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                                            >
                                                <KeyRound className="w-3.5 h-3.5" />
                                                Configurar App Key de Gmail
                                            </button>
                                        )}
                                        {approvalResultModal.emailTo && (
                                            <a
                                                href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                                                    approvalResultModal.emailTo
                                                )}&su=${encodeURIComponent(
                                                    `🎉 ¡Tu campaña "${approvalResultModal.campaign.title}" ha sido aprobada en Unidos EC!`
                                                )}&body=${encodeURIComponent(
                                                    buildApprovalInternalMessage(
                                                        approvalResultModal.campaign.organizer?.name || 'Organizador',
                                                        approvalResultModal.campaign.title,
                                                        approvalResultModal.campaign.id
                                                    ).message
                                                )}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="px-3.5 py-2 bg-white border border-amber-300 hover:bg-amber-100 text-amber-900 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                                            >
                                                <Mail className="w-3.5 h-3.5" />
                                                Abrir en Gmail Web ahora ↗
                                            </a>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Links de compartir incluidos en el correo */}
                            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                                <div className="flex items-center justify-between">
                                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                                        <Share2 className="w-4 h-4 text-primary" />
                                        Enlaces de Redes Sociales Enviados al Creador
                                    </h4>
                                    <button
                                        onClick={() => {
                                            navigator.clipboard.writeText(approvalResultModal.shareLinks.campaignUrl);
                                            alert('✅ Enlace de la campaña copiado al portapapeles');
                                        }}
                                        className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
                                    >
                                        <Copy className="w-3.5 h-3.5" /> Copiar link
                                    </button>
                                </div>

                                <div className="p-2.5 bg-white border border-slate-200 rounded-xl font-mono text-xs text-slate-700 truncate">
                                    {approvalResultModal.shareLinks.campaignUrl}
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                    <a
                                        href={approvalResultModal.shareLinks.whatsapp}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="py-2 px-3 bg-[#25D366] hover:opacity-95 text-white rounded-xl text-xs font-bold text-center transition flex items-center justify-center gap-1.5 shadow-sm"
                                    >
                                        💬 WhatsApp
                                    </a>
                                    <a
                                        href={approvalResultModal.shareLinks.facebook}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="py-2 px-3 bg-[#1877F2] hover:opacity-95 text-white rounded-xl text-xs font-bold text-center transition flex items-center justify-center gap-1.5 shadow-sm"
                                    >
                                        📘 Facebook
                                    </a>
                                    <a
                                        href={approvalResultModal.shareLinks.twitter}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="py-2 px-3 bg-slate-900 hover:opacity-95 text-white rounded-xl text-xs font-bold text-center transition flex items-center justify-center gap-1.5 shadow-sm"
                                    >
                                        ✖️ X (Twitter)
                                    </a>
                                    <a
                                        href={approvalResultModal.shareLinks.telegram}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="py-2 px-3 bg-[#0088cc] hover:opacity-95 text-white rounded-xl text-xs font-bold text-center transition flex items-center justify-center gap-1.5 shadow-sm"
                                    >
                                        ✈️ Telegram
                                    </a>
                                    <a
                                        href={approvalResultModal.shareLinks.linkedin}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="py-2 px-3 bg-[#0A66C2] hover:opacity-95 text-white rounded-xl text-xs font-bold text-center transition flex items-center justify-center gap-1.5 shadow-sm"
                                    >
                                        💼 LinkedIn
                                    </a>
                                    <Link
                                        to={`/campaign/${approvalResultModal.campaign.id}`}
                                        target="_blank"
                                        className="py-2 px-3 bg-primary hover:bg-[#008f5b] text-white rounded-xl text-xs font-bold text-center transition flex items-center justify-center gap-1.5 shadow-sm"
                                    >
                                        <ExternalLink className="w-3.5 h-3.5" /> Ver Campaña
                                    </Link>
                                </div>
                            </div>

                            <div className="flex justify-end pt-1">
                                <button
                                    onClick={() => setApprovalResultModal(null)}
                                    className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition"
                                >
                                    Entendido
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const ManualDonationModal = ({ campaign, onClose, onSuccess }: { campaign: any, onClose: () => void, onSuccess: () => void }) => {
    const [donorName, setDonorName] = useState("");
    const [amount, setAmount] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const amt = parseFloat(amount);
        if (isNaN(amt) || amt <= 0) {
            alert("Monto inválido");
            return;
        }
        if (!donorName.trim()) {
            alert("Nombre de donante requerido");
            return;
        }

        setLoading(true);
        try {
            await addManualDonation(campaign.id, amt, donorName);
            onSuccess();
        } catch (error) {
            alert("Error al añadir fondos");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
                <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-gray-900 flex items-center px-2">
                        <Coins className="h-5 w-5 text-emerald-500 mr-2" /> Añadir Fondos
                    </h2>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition">
                        <X className="h-6 w-6 text-gray-400" />
                    </button>
                </div>

                <div className="p-6">
                    <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 rounded-xl">
                        <p className="text-xs text-emerald-700 font-bold uppercase tracking-wider mb-1">Campaña Destino</p>
                        <p className="text-sm font-black text-emerald-900 truncate">{campaign.title}</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 px-1">Nombre del Donante</label>
                            <input
                                type="text"
                                required
                                value={donorName}
                                onChange={(e) => setDonorName(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none"
                                placeholder="Ej: Donación Anónima / Juan Pérez"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 px-1">Monto ($)</label>
                            <input
                                type="number"
                                required
                                min="0.01"
                                step="0.01"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none text-2xl font-black text-emerald-600"
                                placeholder="0.00"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-slate-900 text-white font-black py-4 rounded-xl flex items-center justify-center hover:bg-slate-800 transition active:scale-[0.98] disabled:opacity-50 mt-6 shadow-xl shadow-slate-200"
                        >
                            {loading ? <RefreshCw className="w-6 h-6 animate-spin" /> : "AÑADIR FONDOS AHORA"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

const DonationsView = () => {
    const [donations, setDonations] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editAmount, setEditAmount] = useState<string>("");

    const fetchData = async () => {
        setLoading(true);
        try {
            const data = await getAllDonations();
            setDonations(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleEditStart = (don: any) => {
        setEditingId(don.id);
        setEditAmount(don.amount.toString());
    };

    const handleEditSave = async (don: any) => {
        const newAmount = parseFloat(editAmount);
        if (isNaN(newAmount)) return;
        try {
            await updateDonation(don.campaignId, don.id, newAmount);
            setEditingId(null);
            fetchData();
        } catch (error) {
            alert("Error al actualizar donación");
        }
    };

    const handleDelete = async (don: any) => {
        if (!confirm("¿Seguro que deseas eliminar esta donación? Se restará del total de la campaña.")) return;
        try {
            await deleteDonation(don.campaignId, don.id);
            fetchData();
        } catch (error) {
            alert("Error al eliminar donación");
        }
    };

    if (loading) return <div className="flex justify-center items-center py-20"><RefreshCw className="animate-spin text-primary" /></div>;

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h3 className="font-bold text-gray-800">Transacciones Recientes ({donations.length})</h3>
                <button onClick={fetchData} className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50"><RefreshCw className="w-4 h-4 text-gray-500" /></button>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 text-gray-500 text-[11px] uppercase tracking-wider font-bold">
                        <tr>
                            <th className="px-6 py-4">Donante</th>
                            <th className="px-6 py-4">Campaña</th>
                            <th className="px-6 py-4">Fecha</th>
                            <th className="px-6 py-4">Monto</th>
                            <th className="px-6 py-4">ID Transacción</th>
                            <th className="px-6 py-4 text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {donations.map((don) => (
                            <tr key={don.id} className="hover:bg-gray-50/50 transition-colors">
                                <td className="px-6 py-4">
                                    <div className="flex items-center space-x-2">
                                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">
                                            {don.donorName?.charAt(0)}
                                        </div>
                                        <span className="text-sm font-bold text-gray-900">{don.donorName}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-600 truncate max-w-[200px]">{don.campaignTitle}</td>
                                <td className="px-6 py-4 text-sm text-gray-500">
                                    {don.createdAt?.seconds ? new Date(don.createdAt.seconds * 1000).toLocaleDateString() : 'Recién'}
                                </td>
                                <td className="px-6 py-4">
                                    {editingId === don.id ? (
                                        <input
                                            type="number"
                                            value={editAmount}
                                            onChange={(e) => setEditAmount(e.target.value)}
                                            className="w-20 px-2 py-1 border border-primary rounded text-sm outline-none"
                                            autoFocus
                                        />
                                    ) : (
                                        <span className="text-sm font-black text-emerald-600">${don.amount}</span>
                                    )}
                                </td>
                                <td className="px-6 py-4">
                                    <span className="text-[10px] bg-gray-100 px-2 py-1 rounded text-gray-500 font-mono italic">{don.id.substring(0, 8)}...</span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex items-center justify-end space-x-1">
                                        {editingId === don.id ? (
                                            <>
                                                <button onClick={() => handleEditSave(don)} className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg"><Check className="w-4 h-4" /></button>
                                                <button onClick={() => setEditingId(null)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"><X className="w-4 h-4" /></button>
                                            </>
                                        ) : (
                                            <>
                                                <button onClick={() => handleEditStart(don)} className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-lg"><Edit3 className="w-4 h-4" /></button>
                                                <button onClick={() => handleDelete(don)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                                            </>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const UsersView = () => {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [docViewModal, setDocViewModal] = useState<{ url: string; title: string } | null>(null);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [usersData, campaignsData] = await Promise.all([
                getAllUsers(),
                getAllCampaigns().catch(() => [])
            ]);

            // Mapa de respaldo con teléfonos registrados en campañas por uid o email
            const phoneByUid: Record<string, string> = {};
            const phoneByEmail: Record<string, string> = {};
            (campaignsData as any[]).forEach((camp) => {
                const phone = camp?.organizer?.phone;
                if (!phone) return;
                const uid = camp.userId || camp.organizerId || camp.organizer?.uid;
                const email = camp.organizer?.email?.trim().toLowerCase();
                if (uid && !phoneByUid[uid]) phoneByUid[uid] = phone;
                if (email && !phoneByEmail[email]) phoneByEmail[email] = phone;
            });

            const enrichedUsers = (usersData as any[]).map((u) => {
                const emailKey = u.email?.trim().toLowerCase();
                const resolvedPhone = u.phone || (u.uid ? phoneByUid[u.uid] : '') || (emailKey ? phoneByEmail[emailKey] : '') || '';
                return { ...u, resolvedPhone };
            });

            setUsers(enrichedUsers);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleDelete = async (uid: string) => {
        if (uid === 'ueservicesllc1@gmail.com') { // Protection for main admin
            alert("No puedes eliminar al administrador principal.");
            return;
        }
        if (!confirm("¿Seguro que deseas eliminar este usuario de la base de datos?")) return;
        try {
            await deleteUser(uid);
            fetchData();
        } catch (error) {
            alert("Error al eliminar usuario");
        }
    };

    if (loading) return <div className="flex justify-center items-center py-20"><RefreshCw className="animate-spin text-primary" /></div>;

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h3 className="font-bold text-gray-800">Usuarios Registrados ({users.length})</h3>
                <button onClick={fetchData} className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50"><RefreshCw className="w-4 h-4 text-gray-500" /></button>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 text-gray-500 text-[11px] uppercase tracking-wider font-bold">
                        <tr>
                            <th className="px-6 py-4">Usuario</th>
                            <th className="px-6 py-4">Email</th>
                            <th className="px-6 py-4">Teléfono Celular</th>
                            <th className="px-6 py-4 text-center">Verificación de Retiro</th>
                            <th className="px-6 py-4">Última Conexión</th>
                            <th className="px-6 py-4">UID</th>
                            <th className="px-6 py-4 text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {users.map((user) => {
                            const userPhone = user.resolvedPhone || user.phone || '';
                            const userWaUrl = userPhone ? formatWhatsAppUrl(userPhone) : null;
                            return (
                            <tr key={user.uid} className="hover:bg-gray-50/50 transition-colors">
                                <td className="px-6 py-4">
                                    <div className="flex items-center space-x-3">
                                        <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-100">
                                            {user.photoURL ? (
                                                <img src={user.photoURL} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary font-bold text-xs">
                                                    {user.displayName?.charAt(0) || 'U'}
                                                </div>
                                            )}
                                        </div>
                                        <span className="text-sm font-bold text-gray-900">{user.displayName || 'Usuario'}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-600">{user.email}</td>
                                <td className="px-6 py-4 text-sm">
                                    {userPhone ? (
                                        <div className="flex items-center gap-2">
                                            <a
                                                href={`tel:${userPhone}`}
                                                className="inline-flex items-center gap-1.5 font-semibold text-gray-800 hover:text-primary transition"
                                                title="Llamar al usuario"
                                            >
                                                <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                                <span>{userPhone}</span>
                                            </a>
                                            {userWaUrl && (
                                                <a
                                                    href={userWaUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="p-1 rounded-md bg-green-50 text-green-700 hover:bg-green-100 transition"
                                                    title="Abrir chat de WhatsApp"
                                                >
                                                    <MessageCircle className="w-3.5 h-3.5" />
                                                </a>
                                            )}
                                        </div>
                                    ) : (
                                        <span className="text-xs text-gray-400 italic">No registrado</span>
                                    )}
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <div className="flex items-center justify-center gap-1.5 flex-wrap">
                                        {user.verification_id_card_url ? (
                                            <button
                                                onClick={() => setDocViewModal({ url: user.verification_id_card_url, title: `Cédula de Identidad - ${user.displayName || user.email}` })}
                                                className="px-2 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-bold transition flex items-center gap-1 shadow-sm"
                                                title="Ver Cédula de Identidad"
                                            >
                                                <Eye className="w-3 h-3" /> 🪪 Cédula
                                            </button>
                                        ) : null}
                                        {user.verification_bank_certificate_url ? (
                                            <button
                                                onClick={() => setDocViewModal({ url: user.verification_bank_certificate_url, title: `Certificado Bancario - ${user.displayName || user.email}` })}
                                                className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg text-xs font-bold transition flex items-center gap-1 shadow-sm"
                                                title="Ver Certificado Bancario"
                                            >
                                                <Eye className="w-3 h-3" /> 🏦 Banco
                                            </button>
                                        ) : null}
                                        {!user.verification_id_card_url && !user.verification_bank_certificate_url && (
                                            <span className="text-[11px] text-gray-300 italic">Sin documentos</span>
                                        )}
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500">
                                    {user.lastLogin?.seconds ? new Date(user.lastLogin.seconds * 1000).toLocaleString() : 'N/A'}
                                </td>
                                <td className="px-6 py-4">
                                    <span className="text-[10px] bg-gray-100 px-2 py-1 rounded text-gray-500 font-mono">{user.uid.substring(0, 8)}...</span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <SendMessageButton
                                            userId={user.uid}
                                            userEmail={user.email || ''}
                                            userName={user.displayName || user.email || 'Usuario'}
                                            buttonLabel="Mensaje"
                                            buttonClass="text-xs py-1.5 px-3 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg flex items-center gap-1 font-bold"
                                        />
                                        <button
                                            onClick={() => handleDelete(user.uid)}
                                            className="p-2 text-gray-400 hover:text-red-500 transition-colors hover:bg-red-50 rounded-lg"
                                            title="Eliminar Usuario"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Modal: Ver documento de usuario */}
            {docViewModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={() => setDocViewModal(null)}>
                    <div className="bg-white rounded-2xl overflow-hidden shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                        <div className="p-4 border-b flex items-center justify-between bg-slate-900 text-white">
                            <h2 className="font-bold text-sm flex items-center truncate max-w-[80%]">
                                <FileText className="w-4 h-4 mr-2 text-blue-400 flex-shrink-0" />
                                <span className="truncate">{docViewModal.title}</span>
                            </h2>
                            <div className="flex items-center gap-2">
                                <a
                                    href={docViewModal.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg text-xs font-bold flex items-center gap-1 transition"
                                    title="Abrir en pestaña nueva"
                                >
                                    <Download className="w-4 h-4" /> Abrir Original
                                </a>
                                <button onClick={() => setDocViewModal(null)} className="p-1.5 hover:bg-white/10 rounded-full"><X className="w-5 h-5" /></button>
                            </div>
                        </div>
                        <div className="overflow-auto flex-1 p-4 bg-slate-100 flex items-center justify-center min-h-[400px]">
                            {docViewModal.url.match(/\.(jpg|jpeg|png|gif|webp)(\?.*)?$/i) ? (
                                <img src={docViewModal.url} alt={docViewModal.title} className="max-w-full max-h-[75vh] object-contain rounded-xl shadow" />
                            ) : (
                                <iframe src={docViewModal.url} title={docViewModal.title} className="w-full h-[75vh] rounded-xl border bg-white shadow" />
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const WithdrawalsView = () => {
    const [requests, setRequests] = useState<WithdrawalRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    const fetchData = async () => {
        setLoading(true);
        try {
            const data = await getAllWithdrawalRequests();
            setRequests(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleUpdateStatus = async (id: string, status: WithdrawalRequest['status']) => {
        const label = status === 'completed' ? 'completado' : 'rechazado';
        if (!confirm(`¿Marcar este retiro como ${label}?`)) return;
        setUpdatingId(id);
        try {
            await updateWithdrawalStatus(id, status);
            const req = requests.find(r => r.id === id);
            if (req) {
                const recipientId = req.userId || req.organizerEmail;
                if (recipientId && (status === 'completed' || status === 'rejected')) {
                    await sendSystemNotification.withdrawalStatus(recipientId, req.campaignId, status, req.organizerEmail).catch(console.error);
                }
            }
            // Optimistic update: actualiza en el estado local
            setRequests(prev =>
                prev.map(r => r.id === id ? { ...r, status } : r)
            );
        } catch (error) {
            alert('Error al actualizar el estado. Intenta de nuevo.');
            console.error(error);
        } finally {
            setUpdatingId(null);
        }
    };

    if (loading) return <div className="flex justify-center items-center py-20"><RefreshCw className="animate-spin text-primary" /></div>;

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h3 className="font-bold text-gray-800">Solicitudes de Retiro ({requests.length})</h3>
                <button onClick={fetchData} className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50"><RefreshCw className="w-4 h-4 text-gray-500" /></button>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 text-gray-500 text-[11px] uppercase tracking-wider font-bold">
                        <tr>
                            <th className="px-6 py-4">Campaña / Organizador</th>
                            <th className="px-6 py-4">Datos del Solicitante</th>
                            <th className="px-6 py-4">Datos Bancarios</th>
                            <th className="px-6 py-4 text-center">Monto</th>
                            <th className="px-6 py-4 text-center">Estado</th>
                            <th className="px-6 py-4 text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {requests.length === 0 && (
                            <tr><td colSpan={6} className="px-6 py-12 text-center text-gray-400 text-sm">No hay solicitudes de retiro aún.</td></tr>
                        )}
                        {requests.map((req) => (
                            <tr key={req.id} className="hover:bg-gray-50/50 transition-colors">
                                <td className="px-6 py-4">
                                    <div className="max-w-[180px]">
                                        <p className="text-sm font-bold text-gray-900 truncate">{req.campaignTitle}</p>
                                        <p className="text-xs text-gray-500 truncate">{req.organizerEmail}</p>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="text-sm">
                                        <p className="font-bold text-gray-900">{req.firstName} {req.lastName}</p>
                                        <p className="text-xs text-gray-500">C.I: {req.idNumber}</p>
                                        {req.ruc && <p className="text-xs text-gray-500">RUC: {req.ruc}</p>}
                                        <p className="text-xs text-gray-500">{req.phone}</p>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="text-sm">
                                        <p className="font-medium text-gray-900">{req.bankName}</p>
                                        <p className="text-xs text-gray-500">CTA: {req.bankAccountNumber}</p>
                                        <p className="text-xs text-gray-400 capitalize">{req.accountType}</p>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-center font-black text-slate-800">
                                    ${req.amountRequested.toLocaleString()}
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <span className={`inline-flex items-center px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                                        req.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                                        req.status === 'completed' ? 'bg-green-100 text-green-700' :
                                        req.status === 'rejected' ? 'bg-red-100 text-red-600' :
                                        'bg-gray-100 text-gray-600'
                                    }`}>
                                        {req.status === 'pending' ? <Clock className="w-3 h-3 mr-1" /> : <CheckCircle2 className="w-3 h-3 mr-1" />}
                                        {req.status === 'pending' ? 'Pendiente' :
                                         req.status === 'completed' ? 'Completado' :
                                         req.status === 'rejected' ? 'Rechazado' : req.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex items-center justify-end gap-1">
                                        <SendMessageButton
                                            userId={req.userId || req.organizerEmail}
                                            userEmail={req.organizerEmail}
                                            userName={`${req.firstName} ${req.lastName}`}
                                            campaignId={req.campaignId}
                                            campaignTitle={req.campaignTitle}
                                            preselectedCategory="Retiro de fondos"
                                            buttonLabel=""
                                            buttonClass="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                                        />
                                        {req.status === 'pending' && (
                                            <>
                                                <button
                                                    onClick={() => req.id && handleUpdateStatus(req.id, 'completed')}
                                                    disabled={updatingId === req.id}
                                                    className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition disabled:opacity-40"
                                                    title="Marcar como completado"
                                                >
                                                    {updatingId === req.id ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
                                                </button>
                                                <button
                                                    onClick={() => req.id && handleUpdateStatus(req.id, 'rejected')}
                                                    disabled={updatingId === req.id}
                                                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition disabled:opacity-40"
                                                    title="Rechazar solicitud"
                                                >
                                                    <X className="w-5 h-5" />
                                                </button>
                                            </>
                                        )}
                                        {req.status !== 'pending' && (
                                            <span className="text-xs text-gray-400 italic ml-2">Procesado</span>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const AccountingView = () => (
    <div className="p-8 text-center text-gray-500 italic">Módulo de contabilidad en desarrollo...</div>
);

// ─────────────────────────────────────────────────────────────────────────────
// MEDICAL & DOCUMENT VERIFICATION VIEW (Centro de Auditoría y Respaldos)
// ─────────────────────────────────────────────────────────────────────────────
const DOC_TYPE_LABELS: Record<VerificationDocType, string> = {
    medical: 'Certificado Médico / Epicrisis',
    id_card: 'Cédula de Identidad',
    bank_certificate: 'Certificado Bancario Oficial',
    authorization_letter: 'Carta de Autorización',
    additional: 'Respaldos Adicionales',
};

const MedicalVerificationView = () => {
    const [campaigns, setCampaigns] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionModal, setActionModal] = useState<{
        campaign: any;
        docType: VerificationDocType | 'all';
        action: 'approved' | 'rejected' | 'more_info_required';
    } | null>(null);
    const [selectedDocType, setSelectedDocType] = useState<VerificationDocType | 'all'>('all');
    const [adminNote, setAdminNote] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [docViewModal, setDocViewModal] = useState<{ url: string; title: string } | null>(null);
    const [logModal, setLogModal] = useState<{ campaign: any; logs: MedicalVerificationLog[] } | null>(null);
    const [loadingLog, setLoadingLog] = useState(false);
    const [filterStatus, setFilterStatus] = useState<'all' | 'under_review' | 'pending_upload' | 'approved' | 'rejected' | 'more_info_required'>('all');

    const fetchData = async () => {
        setLoading(true);
        try {
            const data = await getAllMedicalCampaigns();
            setCampaigns(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const openActionModal = (
        campaign: any,
        docType: VerificationDocType | 'all',
        action: 'approved' | 'rejected' | 'more_info_required'
    ) => {
        setAdminNote('');
        setSelectedDocType(docType);
        setActionModal({ campaign, docType, action });
    };

    const handleSubmitAction = async () => {
        if (!actionModal) return;
        if ((actionModal.action === 'rejected' || actionModal.action === 'more_info_required') && !adminNote.trim()) {
            alert('Debes escribir un motivo o nota explicativa para el usuario.');
            return;
        }
        setSubmitting(true);
        try {
            const camp = actionModal.campaign;
            const recipientId = camp.organizerId || camp.userId || (camp.organizer as any)?.uid || camp.organizer?.email;
            const targetDocTypes: VerificationDocType[] = selectedDocType === 'all'
                ? (['id_card', 'bank_certificate', 'authorization_letter', 'medical'] as VerificationDocType[])
                : [selectedDocType];

            for (const dt of targetDocTypes) {
                await updateVerificationDocumentStatus(
                    camp.id,
                    dt,
                    actionModal.action,
                    'admin',
                    adminNote.trim()
                );

                if (recipientId) {
                    const label = DOC_TYPE_LABELS[dt] || dt;
                    await sendSystemNotification.verificationDocReviewed(
                        recipientId,
                        camp.id,
                        label,
                        actionModal.action,
                        adminNote.trim(),
                        camp.organizer?.email
                    ).catch(console.error);
                }
            }

            setActionModal(null);
            fetchData();
        } catch (e) {
            console.error(e);
            alert('Error al actualizar el estado de los documentos. Intenta de nuevo.');
        } finally {
            setSubmitting(false);
        }
    };

    const openLog = async (campaign: any) => {
        setLoadingLog(true);
        setLogModal({ campaign, logs: [] });
        try {
            const logs = await getMedicalVerificationLog(campaign.id);
            setLogModal({ campaign, logs });
        } catch (e) {
            console.error(e);
        } finally {
            setLoadingLog(false);
        }
    };

    const docBadge = (status?: string) => {
        const s = status || 'pending_upload';
        const map: Record<string, { label: string; cls: string }> = {
            pending_upload:     { label: 'Pendiente', cls: 'bg-gray-100 text-gray-600' },
            uploaded:           { label: 'Subido', cls: 'bg-blue-100 text-blue-700' },
            under_review:       { label: 'En revisión', cls: 'bg-amber-100 text-amber-800 animate-pulse' },
            approved:           { label: 'Aprobado', cls: 'bg-emerald-100 text-emerald-800 font-bold' },
            rejected:           { label: 'Rechazado', cls: 'bg-red-100 text-red-700' },
            more_info_required: { label: 'Requiere info', cls: 'bg-purple-100 text-purple-700' },
            not_required:       { label: 'No requerido', cls: 'bg-gray-50 text-gray-400' },
        };
        const item = map[s] ?? { label: s, cls: 'bg-gray-100 text-gray-600' };
        return <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${item.cls}`}>{item.label}</span>;
    };

    const isCampaignUnderReview = (c: any) =>
        c.medicalDocumentStatus === 'under_review' ||
        c.idDocumentStatus === 'under_review' ||
        c.bankCertificateStatus === 'under_review' ||
        c.authorizationLetterStatus === 'under_review';

    const filtered = campaigns.filter(c => {
        if (filterStatus === 'all') return true;
        if (filterStatus === 'under_review') return isCampaignUnderReview(c);
        return (
            c.medicalDocumentStatus === filterStatus ||
            c.idDocumentStatus === filterStatus ||
            c.bankCertificateStatus === filterStatus ||
            c.authorizationLetterStatus === filterStatus
        );
    });

    const pendingCount = campaigns.filter(isCampaignUnderReview).length;

    if (loading) return <div className="flex justify-center items-center py-20"><RefreshCw className="animate-spin text-primary" /></div>;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center space-x-3">
                        <div className="bg-blue-100 p-3 rounded-xl">
                            <FileCheck className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-gray-900">Centro de Auditoría y Verificación de Documentos</h2>
                            <p className="text-sm text-gray-500">Revisión de Cédulas, Certificados Bancarios, Cartas de Autorización y Epicrisis Médicas</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        {pendingCount > 0 && (
                            <span className="inline-flex items-center px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-sm font-bold">
                                <AlertTriangle className="w-4 h-4 mr-1" /> {pendingCount} campaña{pendingCount > 1 ? 's' : ''} con documentos por revisar
                            </span>
                        )}
                        <button onClick={fetchData} className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50">
                            <RefreshCw className="w-4 h-4 text-gray-500" />
                        </button>
                    </div>
                </div>

                {/* Filtros */}
                <div className="flex flex-wrap gap-2 mt-4">
                    {(['all', 'under_review', 'pending_upload', 'approved', 'rejected', 'more_info_required'] as const).map(s => (
                        <button
                            key={s}
                            onClick={() => setFilterStatus(s)}
                            className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                                filterStatus === s
                                    ? 'bg-slate-900 text-white shadow-sm'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                        >
                            {s === 'all' ? `Todas (${campaigns.length})` :
                             s === 'under_review' ? `En revisión (${pendingCount})` :
                             s === 'pending_upload' ? 'Pendientes' :
                             s === 'approved' ? 'Aprobadas' :
                             s === 'rejected' ? 'Rechazadas' : 'Más info solicitada'}
                        </button>
                    ))}
                </div>
            </div>

            {/* Tabla Principal */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-gray-500 text-[11px] uppercase tracking-wider font-bold">
                            <tr>
                                <th className="px-6 py-4">Campaña / Organizador</th>
                                <th className="px-6 py-4 text-center">🪪 Cédula ID</th>
                                <th className="px-6 py-4 text-center">🏦 Cert. Bancario</th>
                                <th className="px-6 py-4 text-center">📜 Carta Poder</th>
                                <th className="px-6 py-4 text-center">⚕️ Doc. Médico</th>
                                <th className="px-6 py-4 text-center">Recaudado</th>
                                <th className="px-6 py-4 text-right">Acciones de Auditoría</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filtered.length === 0 && (
                                <tr><td colSpan={7} className="px-6 py-12 text-center text-gray-400 text-sm">No hay campañas en este filtro.</td></tr>
                            )}
                            {filtered.map(camp => (
                                <tr key={camp.id} className="hover:bg-gray-50/50 transition-colors">
                                    {/* Campaña */}
                                    <td className="px-6 py-4">
                                        <div className="max-w-[200px]">
                                            <p className="text-sm font-bold text-gray-900 truncate">{camp.title}</p>
                                            <p className="text-xs text-gray-500 truncate">{camp.organizer?.email || camp.userId}</p>
                                            <span className="inline-block mt-1 px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-[10px] font-bold">
                                                {camp.category || 'General'}
                                            </span>
                                        </div>
                                    </td>

                                    {/* 1. Cédula */}
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex flex-col items-center gap-1">
                                            {docBadge(camp.idDocumentStatus)}
                                            {camp.idDocumentUrl ? (
                                                <button
                                                    onClick={() => setDocViewModal({ url: camp.idDocumentUrl, title: `Cédula de Identidad - ${camp.title}` })}
                                                    className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:underline bg-blue-50 px-2 py-0.5 rounded"
                                                >
                                                    <Eye className="w-3 h-3" /> Ver
                                                </button>
                                            ) : (
                                                <span className="text-[10px] text-gray-300 italic">No subido</span>
                                            )}
                                        </div>
                                    </td>

                                    {/* 2. Certificado Bancario */}
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex flex-col items-center gap-1">
                                            {docBadge(camp.bankCertificateStatus)}
                                            {camp.bankCertificateUrl ? (
                                                <button
                                                    onClick={() => setDocViewModal({ url: camp.bankCertificateUrl, title: `Certificado Bancario - ${camp.title}` })}
                                                    className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:underline bg-emerald-50 px-2 py-0.5 rounded"
                                                >
                                                    <Eye className="w-3 h-3" /> Ver
                                                </button>
                                            ) : (
                                                <span className="text-[10px] text-gray-300 italic">No subido</span>
                                            )}
                                        </div>
                                    </td>

                                    {/* 3. Carta Autorización */}
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex flex-col items-center gap-1">
                                            {camp.beneficiary === 'myself' && !camp.authorizationLetterUrl ? (
                                                <span className="text-[10px] text-gray-400 bg-gray-100 px-2 py-0.5 rounded">No aplica</span>
                                            ) : (
                                                <>
                                                    {docBadge(camp.authorizationLetterStatus)}
                                                    {camp.authorizationLetterUrl ? (
                                                        <button
                                                            onClick={() => setDocViewModal({ url: camp.authorizationLetterUrl, title: `Carta de Autorización - ${camp.title}` })}
                                                            className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 hover:underline bg-amber-50 px-2 py-0.5 rounded"
                                                        >
                                                            <Eye className="w-3 h-3" /> Ver
                                                        </button>
                                                    ) : (
                                                        <span className="text-[10px] text-gray-300 italic">Pendiente</span>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    </td>

                                    {/* 4. Certificado Médico */}
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex flex-col items-center gap-1">
                                            {docBadge(camp.medicalDocumentStatus)}
                                            {camp.medicalDocumentUrl ? (
                                                <button
                                                    onClick={() => setDocViewModal({ url: camp.medicalDocumentUrl, title: `Certificado Médico - ${camp.title}` })}
                                                    className="inline-flex items-center gap-1 text-[11px] font-bold text-red-700 hover:underline bg-red-50 px-2 py-0.5 rounded"
                                                >
                                                    <Eye className="w-3 h-3" /> Ver
                                                </button>
                                            ) : (
                                                <span className="text-[10px] text-gray-300 italic">No adjunto</span>
                                            )}
                                        </div>
                                    </td>

                                    {/* Recaudado */}
                                    <td className="px-6 py-4 text-center font-black text-slate-800">
                                        ${(camp.currentAmount ?? 0).toLocaleString()}
                                        <p className="text-xs text-gray-400 font-normal">de ${(camp.goal ?? 0).toLocaleString()}</p>
                                    </td>

                                    {/* Acciones */}
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-end gap-1 flex-wrap">
                                            {/* Respaldo adicional si existe */}
                                            {camp.additionalVerificationDocUrl && (
                                                <button
                                                    onClick={() => setDocViewModal({ url: camp.additionalVerificationDocUrl, title: `Respaldo Adicional - ${camp.title}` })}
                                                    className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition"
                                                    title="Ver respaldos adicionales"
                                                >
                                                    <Download className="w-4 h-4" />
                                                </button>
                                            )}

                                            {/* Botón Auditoría: Aprobar */}
                                            <button
                                                onClick={() => openActionModal(camp, 'all', 'approved')}
                                                className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition"
                                                title="Aprobar documentación"
                                            >
                                                <ShieldCheck className="w-5 h-5" />
                                            </button>

                                            {/* Botón Auditoría: Solicitar Corrección */}
                                            <button
                                                onClick={() => openActionModal(camp, 'all', 'more_info_required')}
                                                className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition"
                                                title="Solicitar corrección o más info"
                                            >
                                                <MessageSquare className="w-5 h-5" />
                                            </button>

                                            {/* Botón Auditoría: Rechazar */}
                                            <button
                                                onClick={() => openActionModal(camp, 'all', 'rejected')}
                                                className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition"
                                                title="Rechazar documentos"
                                            >
                                                <XCircle className="w-5 h-5" />
                                            </button>

                                            {/* Historial Log */}
                                            <button
                                                onClick={() => openLog(camp)}
                                                className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition"
                                                title="Ver historial de auditoría"
                                            >
                                                <History className="w-5 h-5" />
                                            </button>

                                            {/* Mensaje directo */}
                                            <SendMessageButton
                                                userId={camp.organizerId || camp.userId || (camp.organizer as any)?.uid || camp.organizer?.email || ''}
                                                userEmail={camp.organizer?.email || ''}
                                                userName={camp.organizer?.name || camp.organizer?.email || 'Creador'}
                                                campaignId={camp.id}
                                                campaignTitle={camp.title}
                                                preselectedCategory="Documentación médica"
                                                buttonLabel=""
                                                buttonClass="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                                            />

                                            {/* Ver campaña */}
                                            <Link
                                                to={`/campaign/${camp.id}`}
                                                target="_blank"
                                                className="p-2 text-gray-400 hover:bg-gray-100 rounded-lg transition"
                                                title="Ver campaña en vivo"
                                            >
                                                <FileText className="w-5 h-5" />
                                            </Link>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal: Acción de Auditoría (Aprobar / Rechazar / Solicitar corrección) */}
            {actionModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                        <div className={`p-6 border-b ${
                            actionModal.action === 'approved' ? 'bg-emerald-50 border-emerald-200 text-emerald-900' :
                            actionModal.action === 'rejected' ? 'bg-red-50 border-red-200 text-red-900' :
                            'bg-purple-50 border-purple-200 text-purple-900'
                        }`}>
                            <div className="flex items-center justify-between">
                                <h2 className="font-black text-lg flex items-center gap-2">
                                    {actionModal.action === 'approved' && <ShieldCheck className="w-6 h-6 text-emerald-600" />}
                                    {actionModal.action === 'rejected' && <XCircle className="w-6 h-6 text-red-600" />}
                                    {actionModal.action === 'more_info_required' && <MessageSquare className="w-6 h-6 text-purple-600" />}
                                    {actionModal.action === 'approved' ? 'Aprobar Documentación' :
                                     actionModal.action === 'rejected' ? 'Rechazar Documentos' :
                                     'Solicitar Información Adicional'}
                                </h2>
                                <button onClick={() => setActionModal(null)} className="p-1 hover:bg-black/10 rounded-full"><X className="w-5 h-5" /></button>
                            </div>
                            <p className="text-xs font-semibold mt-1 opacity-80">{actionModal.campaign.title}</p>
                        </div>

                        <div className="p-6 space-y-4">
                            {/* Seleccionar qué documento auditar */}
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-700">Documento a dictaminar:</label>
                                <select
                                    value={selectedDocType}
                                    onChange={e => setSelectedDocType(e.target.value as any)}
                                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-800 outline-none focus:ring-2 focus:ring-primary/20"
                                >
                                    <option value="all">⚡ Todos los documentos de la campaña</option>
                                    <option value="id_card">🪪 Cédula de Identidad</option>
                                    <option value="bank_certificate">🏦 Certificado Bancario Oficial</option>
                                    <option value="authorization_letter">📜 Carta de Autorización / Poder</option>
                                    <option value="medical">⚕️ Certificado Médico / Epicrisis</option>
                                </select>
                            </div>

                            {/* Campo de nota o motivo */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-gray-700">
                                    {actionModal.action === 'more_info_required'
                                        ? '📄 Indica con claridad qué documento o dato falta (obligatorio):'
                                        : actionModal.action === 'rejected'
                                            ? '❌ Motivo del rechazo notificado al usuario (obligatorio):'
                                            : '✅ Observación interna o felicitación (opcional):'}
                                </label>
                                <textarea
                                    rows={4}
                                    required={actionModal.action !== 'approved'}
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none text-xs"
                                    placeholder={
                                        actionModal.action === 'more_info_required'
                                            ? 'Ej: El certificado bancario debe tener fecha menor a 30 días y contener el número de cédula visible...'
                                            : actionModal.action === 'rejected'
                                                ? 'Ej: La foto de la cédula no es legible en el reverso, por favor tomar una foto clara...'
                                                : 'Documentos validados y cotejados con el titular...'
                                    }
                                    value={adminNote}
                                    onChange={e => setAdminNote(e.target.value)}
                                />
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button
                                    onClick={() => setActionModal(null)}
                                    className="flex-1 py-2.5 border border-gray-200 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-50 transition"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={handleSubmitAction}
                                    disabled={submitting || (actionModal.action !== 'approved' && !adminNote.trim())}
                                    className={`flex-1 py-2.5 text-white rounded-xl text-xs font-black transition shadow flex items-center justify-center gap-1.5 disabled:opacity-40 ${
                                        actionModal.action === 'approved' ? 'bg-emerald-600 hover:bg-emerald-700' :
                                        actionModal.action === 'rejected' ? 'bg-red-600 hover:bg-red-700' :
                                        'bg-purple-600 hover:bg-purple-700'
                                    }`}
                                >
                                    {submitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Confirmar Dictamen'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal: Ver documento (Iframe / Imagen) */}
            {docViewModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={() => setDocViewModal(null)}>
                    <div className="bg-white rounded-2xl overflow-hidden shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                        <div className="p-4 border-b flex items-center justify-between bg-slate-900 text-white">
                            <h2 className="font-bold text-sm flex items-center truncate max-w-[80%]">
                                <FileText className="w-4 h-4 mr-2 text-blue-400 flex-shrink-0" />
                                <span className="truncate">{docViewModal.title}</span>
                            </h2>
                            <div className="flex items-center gap-2">
                                <a
                                    href={docViewModal.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg text-xs font-bold flex items-center gap-1 transition"
                                    title="Abrir en pestaña nueva"
                                >
                                    <Download className="w-4 h-4" /> Abrir Original
                                </a>
                                <button onClick={() => setDocViewModal(null)} className="p-1.5 hover:bg-white/10 rounded-full"><X className="w-5 h-5" /></button>
                            </div>
                        </div>
                        <div className="overflow-auto flex-1 p-4 bg-slate-100 flex items-center justify-center min-h-[400px]">
                            {docViewModal.url.match(/\.(jpg|jpeg|png|gif|webp)(\?.*)?$/i) ? (
                                <img src={docViewModal.url} alt="Documento adjunto" className="max-w-full max-h-[75vh] object-contain rounded-xl shadow-lg" />
                            ) : (
                                <iframe src={docViewModal.url} className="w-full h-[75vh] rounded-xl border bg-white shadow-sm" title="Visor de Documento" />
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Modal: Log de auditoría */}
            {logModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl overflow-hidden">
                        <div className="p-5 border-b flex items-center justify-between bg-slate-900 text-white">
                            <h2 className="font-bold text-sm flex items-center">
                                <History className="w-4 h-4 mr-2 text-blue-400" /> Historial de Auditoría de Documentos
                            </h2>
                            <button onClick={() => setLogModal(null)} className="p-1.5 hover:bg-white/10 rounded-full"><X className="w-5 h-5" /></button>
                        </div>
                        <p className="px-6 pt-3 text-xs font-bold text-gray-700">{logModal.campaign.title}</p>
                        <div className="flex-1 overflow-y-auto p-6 space-y-3">
                            {loadingLog && <div className="text-center py-8"><RefreshCw className="animate-spin text-primary mx-auto" /></div>}
                            {!loadingLog && logModal.logs.length === 0 && (
                                <p className="text-center text-gray-400 text-sm py-8">Sin registros de auditoría aún.</p>
                            )}
                            {logModal.logs.map((log, i) => (
                                <div key={log.id ?? i} className="flex gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                                        log.action === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                                        log.action === 'rejected' ? 'bg-red-100 text-red-700' :
                                        log.action === 'more_info_requested' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                                    }`}>
                                        {log.action === 'approved' ? <CheckCircle2 className="w-4 h-4" /> :
                                         log.action === 'rejected' ? <XCircle className="w-4 h-4" /> :
                                         log.action === 'more_info_requested' ? <MessageSquare className="w-4 h-4" /> :
                                         <FileText className="w-4 h-4" />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between flex-wrap gap-1">
                                            <p className="text-xs font-bold text-gray-900">
                                                {log.docType ? (DOC_TYPE_LABELS[log.docType] || log.docType) : 'Documento'}: {' '}
                                                {log.action === 'uploaded' ? 'Subido por usuario' :
                                                 log.action === 'resubmitted' ? 'Reenviado corregido' :
                                                 log.action === 'approved' ? 'Aprobado por Auditoría' :
                                                 log.action === 'rejected' ? 'Rechazado' :
                                                 'Se solicitó corrección / más datos'}
                                            </p>
                                            <span className="text-[10px] text-gray-400">
                                                {log.timestamp?.seconds
                                                    ? new Date(log.timestamp.seconds * 1000).toLocaleString('es-EC')
                                                    : 'Ahora'}
                                            </span>
                                        </div>
                                        <p className="text-[10px] text-gray-500">
                                            {log.statusBefore} → {log.statusAfter}
                                            {log.adminId && ` • Auditor: ${log.adminId}`}
                                        </p>
                                        {log.adminNote && <p className="text-xs text-gray-700 mt-1 italic bg-white p-2 rounded-lg border border-gray-100">{log.adminNote}</p>}
                                        {log.documentUrl && (
                                            <a
                                                href={log.documentUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1 text-[10px] text-blue-600 font-bold mt-1 hover:underline"
                                            >
                                                <Eye className="w-3 h-3" /> Ver archivo de este registro
                                            </a>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// ─────────────────────────────────────────────────────────────
// COMPONENTE: MENSAJERÍA ADMINISTRATIVA (AdminMessagesView)
// ─────────────────────────────────────────────────────────────
const MESSAGE_CATEGORIES_LIST: MessageCategory[] = [
    'Verificación de identidad',
    'Verificación bancaria',
    'Verificación de campaña',
    'Documentación médica',
    'Retiro de fondos',
    'Seguridad',
    'Donaciones',
    'Campaña',
    'Soporte',
    'Otro',
];

const STATUS_BADGE_MAP: Record<ConversationStatus, { label: string; cls: string }> = {
    open: { label: 'Abierto', cls: 'bg-blue-100 text-blue-800' },
    waiting_for_user: { label: 'Esperando usuario', cls: 'bg-amber-100 text-amber-800' },
    waiting_for_admin: { label: 'Esperando admin', cls: 'bg-purple-100 text-purple-800 font-bold' },
    resolved: { label: 'Resuelto', cls: 'bg-green-100 text-green-800' },
    closed: { label: 'Cerrado', cls: 'bg-gray-100 text-gray-700' },
    archived: { label: 'Archivado', cls: 'bg-gray-100 text-gray-400' },
};

const AdminMessagesView = () => {
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [replyText, setReplyText] = useState('');
    const [sendingReply, setSendingReply] = useState(false);

    // Adjuntos en el chat de respuesta
    const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
    const [attachedPreviews, setAttachedPreviews] = useState<string[]>([]);
    const [previewModalImage, setPreviewModalImage] = useState<string | null>(null);

    // Edición de mensajes enviados
    const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
    const [editingText, setEditingText] = useState('');
    const [savingEdit, setSavingEdit] = useState(false);

    // Filtros y búsqueda
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'unread' | 'waiting_for_admin' | 'waiting_for_user' | 'resolved'>('all');
    const [categoryFilter, setCategoryFilter] = useState<string>('all');

    // Modal nuevo mensaje
    const [isNewModalOpen, setIsNewModalOpen] = useState(false);
    const [allUsers, setAllUsers] = useState<any[]>([]);
    const [allCampaigns, setAllCampaigns] = useState<any[]>([]);
    const [userSearch, setUserSearch] = useState('');
    const [selectedUser, setSelectedUser] = useState<any | null>(null);
    const [selectedCampaignId, setSelectedCampaignId] = useState<string>('');
    const [newCategory, setNewCategory] = useState<MessageCategory>('Soporte');
    const [newSubject, setNewSubject] = useState('');
    const [newBody, setNewBody] = useState('');
    const [submittingNew, setSubmittingNew] = useState(false);
    const [newAttachedFiles, setNewAttachedFiles] = useState<File[]>([]);
    const [newAttachedPreviews, setNewAttachedPreviews] = useState<string[]>([]);

    // Suscripción en tiempo real a todas las conversaciones
    useEffect(() => {
        const unsub = subscribeToAllConversations((convs) => {
            setConversations(convs);
            setLoading(false);
        });
        return () => unsub();
    }, []);

    // Cargar usuarios y campañas para modal de redactar
    useEffect(() => {
        getAllUsers().then(setAllUsers).catch(console.error);
        getAllCampaigns().then(setAllCampaigns).catch(console.error);
    }, []);

    // Suscripción a mensajes de la conversación seleccionada
    useEffect(() => {
        if (!selectedConvId) {
            setMessages([]);
            return;
        }

        setLoadingMessages(true);
        // Marcar como leído por el administrador
        markConversationAsRead(selectedConvId, 'admin').catch(console.error);

        const unsub = subscribeToMessages(selectedConvId, (msgs) => {
            setMessages(msgs);
            setLoadingMessages(false);
        });

        return () => unsub();
    }, [selectedConvId]);

    const activeConversation = conversations.find((c) => c.id === selectedConvId);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files) return;
        const filesArray = Array.from(e.target.files);
        const validImages = filesArray.filter((f) => f.type.startsWith('image/'));
        if (validImages.length === 0) {
            alert('Por favor selecciona únicamente archivos de imagen (JPEG, PNG, WebP).');
            return;
        }
        const previews = validImages.map((f) => URL.createObjectURL(f));
        setAttachedFiles((prev) => [...prev, ...validImages]);
        setAttachedPreviews((prev) => [...prev, ...previews]);
        e.target.value = '';
    };

    const handleRemoveAttachment = (index: number) => {
        setAttachedFiles((prev) => prev.filter((_, i) => i !== index));
        setAttachedPreviews((prev) => {
            URL.revokeObjectURL(prev[index]);
            return prev.filter((_, i) => i !== index);
        });
    };

    const handleSendReply = async () => {
        if ((!replyText.trim() && attachedFiles.length === 0) || !selectedConvId || !activeConversation) return;

        setSendingReply(true);
        try {
            let uploadedUrls: string[] = [];
            if (attachedFiles.length > 0) {
                uploadedUrls = await Promise.all(
                    attachedFiles.map((file) => uploadMessageAttachment(file))
                );
            }

            await sendMessage(
                selectedConvId,
                replyText.trim(),
                'admin',
                'admin',
                'Administración Unidos EC',
                uploadedUrls
            );

            await sendSystemNotification.newAdminMessage(
                activeConversation.userId,
                selectedConvId,
                activeConversation.subject,
                activeConversation.userEmail
            );

            setReplyText('');
            attachedPreviews.forEach((url) => URL.revokeObjectURL(url));
            setAttachedFiles([]);
            setAttachedPreviews([]);
        } catch (error) {
            console.error('Error al enviar respuesta:', error);
            alert('Error al enviar la respuesta o al subir las imágenes adjuntas');
        } finally {
            setSendingReply(false);
        }
    };

    const handleStartEdit = (m: Message) => {
        setEditingMessageId(m.id || null);
        setEditingText(m.message);
    };

    const handleCancelEdit = () => {
        setEditingMessageId(null);
        setEditingText('');
    };

    const handleSaveEdit = async (messageId: string, isLastMessage: boolean) => {
        if (!editingText.trim() || !selectedConvId) return;
        setSavingEdit(true);
        try {
            await editMessage(selectedConvId, messageId, editingText.trim(), isLastMessage);
            setEditingMessageId(null);
            setEditingText('');
        } catch (error) {
            console.error('Error al editar mensaje:', error);
            alert('Error al guardar los cambios del mensaje');
        } finally {
            setSavingEdit(false);
        }
    };

    const handleDeleteMsg = async (messageId: string, isLastMessage: boolean, prevMessageText?: string) => {
        if (!selectedConvId) return;
        if (!window.confirm('¿Estás seguro de que deseas eliminar este mensaje?')) return;
        try {
            await deleteMessage(selectedConvId, messageId, isLastMessage, prevMessageText);
        } catch (error) {
            console.error('Error al eliminar mensaje:', error);
            alert('Error al eliminar el mensaje');
        }
    };

    const handleStatusChange = async (newStatus: ConversationStatus) => {
        if (!selectedConvId) return;
        try {
            await updateConversationStatus(selectedConvId, newStatus);
        } catch (error) {
            console.error('Error al actualizar estado:', error);
            alert('Error al actualizar estado');
        }
    };

    const handleNewFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files) return;
        const filesArray = Array.from(e.target.files);
        const validImages = filesArray.filter((f) => f.type.startsWith('image/'));
        if (validImages.length === 0) {
            alert('Por favor selecciona únicamente archivos de imagen.');
            return;
        }
        const previews = validImages.map((f) => URL.createObjectURL(f));
        setNewAttachedFiles((prev) => [...prev, ...validImages]);
        setNewAttachedPreviews((prev) => [...prev, ...previews]);
        e.target.value = '';
    };

    const handleRemoveNewAttachment = (index: number) => {
        setNewAttachedFiles((prev) => prev.filter((_, i) => i !== index));
        setNewAttachedPreviews((prev) => {
            URL.revokeObjectURL(prev[index]);
            return prev.filter((_, i) => i !== index);
        });
    };

    const handleCreateConversation = async () => {
        if (!selectedUser) {
            alert('Por favor selecciona un usuario destinatario.');
            return;
        }
        if (!newSubject.trim() || (!newBody.trim() && newAttachedFiles.length === 0)) {
            alert('Por favor completa el asunto y el mensaje o adjunta una imagen.');
            return;
        }

        setSubmittingNew(true);
        try {
            let uploadedUrls: string[] = [];
            if (newAttachedFiles.length > 0) {
                uploadedUrls = await Promise.all(
                    newAttachedFiles.map((file) => uploadMessageAttachment(file))
                );
            }

            const matchedCampaign = allCampaigns.find((c) => c.id === selectedCampaignId);
            const convId = await createConversation({
                userId: selectedUser.uid,
                userEmail: selectedUser.email || '',
                userName: selectedUser.displayName || selectedUser.email || 'Usuario',
                campaignId: selectedCampaignId || undefined,
                campaignTitle: matchedCampaign?.title || undefined,
                subject: newSubject.trim(),
                category: newCategory,
                firstMessage: newBody.trim(),
                attachments: uploadedUrls,
                adminId: 'admin',
                adminName: 'Administración Unidos EC',
            });

            await sendSystemNotification.newAdminMessage(
                selectedUser.uid,
                convId,
                newSubject.trim(),
                selectedUser.email
            );

            setIsNewModalOpen(false);
            setSelectedUser(null);
            setSelectedCampaignId('');
            setNewSubject('');
            setNewBody('');
            setUserSearch('');
            newAttachedPreviews.forEach((url) => URL.revokeObjectURL(url));
            setNewAttachedFiles([]);
            setNewAttachedPreviews([]);
            setSelectedConvId(convId);
            alert('✅ Conversación iniciada correctamente.');
        } catch (error) {
            console.error('Error al crear conversación:', error);
            alert('Error al iniciar la conversación');
        } finally {
            setSubmittingNew(false);
        }
    };

    // Filtrado de conversaciones
    const filteredConversations = conversations.filter((c) => {
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            const matchesUser = (c.userName || '').toLowerCase().includes(q);
            const matchesEmail = (c.userEmail || '').toLowerCase().includes(q);
            const matchesSubject = (c.subject || '').toLowerCase().includes(q);
            const matchesCampaign = (c.campaignTitle || '').toLowerCase().includes(q);
            if (!matchesUser && !matchesEmail && !matchesSubject && !matchesCampaign) {
                return false;
            }
        }

        if (statusFilter === 'unread' && (c.unreadByAdmin || 0) === 0) return false;
        if (statusFilter === 'waiting_for_admin' && c.status !== 'waiting_for_admin') return false;
        if (statusFilter === 'waiting_for_user' && c.status !== 'waiting_for_user') return false;
        if (statusFilter === 'resolved' && c.status !== 'resolved') return false;

        if (categoryFilter !== 'all' && c.category !== categoryFilter) return false;

        return true;
    });

    const unreadCount = conversations.reduce((acc, c) => acc + (c.unreadByAdmin || 0), 0);
    const waitingAdminCount = conversations.filter((c) => c.status === 'waiting_for_admin').length;

    return (
        <div className="space-y-6">
            {/* Cabecera y botón nuevo mensaje */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div>
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        <MessageSquare className="w-6 h-6 text-blue-600" />
                        Mensajería y Comunicaciones
                        {unreadCount > 0 && (
                            <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                                {unreadCount} sin leer
                            </span>
                        )}
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                        Centro de comunicación oficial entre la administración y los usuarios de la plataforma
                    </p>
                </div>
                <button
                    onClick={() => setIsNewModalOpen(true)}
                    className="flex items-center justify-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl font-bold hover:bg-[#008f5b] transition shadow-md shadow-primary/10"
                >
                    <Plus className="w-5 h-5" />
                    Nuevo Mensaje
                </button>
            </div>

            {/* Barra de Filtros y Búsqueda */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:w-80">
                    <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        placeholder="Buscar por usuario, correo, asunto..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    />
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
                    <button
                        onClick={() => setStatusFilter('all')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                            statusFilter === 'all'
                                ? 'bg-slate-900 text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                    >
                        Todos ({conversations.length})
                    </button>
                    <button
                        onClick={() => setStatusFilter('unread')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 ${
                            statusFilter === 'unread'
                                ? 'bg-red-600 text-white'
                                : 'bg-red-50 text-red-600 hover:bg-red-100'
                        }`}
                    >
                        Sin leer ({unreadCount})
                    </button>
                    <button
                        onClick={() => setStatusFilter('waiting_for_admin')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                            statusFilter === 'waiting_for_admin'
                                ? 'bg-purple-600 text-white'
                                : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
                        }`}
                    >
                        Requiere respuesta ({waitingAdminCount})
                    </button>
                    <button
                        onClick={() => setStatusFilter('waiting_for_user')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                            statusFilter === 'waiting_for_user'
                                ? 'bg-amber-600 text-white'
                                : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                        }`}
                    >
                        Esperando usuario
                    </button>
                    <button
                        onClick={() => setStatusFilter('resolved')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                            statusFilter === 'resolved'
                                ? 'bg-green-600 text-white'
                                : 'bg-green-50 text-green-700 hover:bg-green-100'
                        }`}
                    >
                        Resueltos
                    </button>

                    {/* Selector de categoría */}
                    <div className="relative min-w-[150px]">
                        <select
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            aria-label="Filtrar por categoría de mensaje"
                            className="w-full px-3 py-1.5 bg-gray-100 border-none rounded-lg text-xs font-bold text-gray-700 focus:ring-2 focus:ring-primary/20 cursor-pointer"
                        >
                            <option value="all">Todas las categorías</option>
                            {MESSAGE_CATEGORIES_LIST.map((cat) => (
                                <option key={cat} value={cat}>
                                    {cat}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Contenedor Principal: 2 Columnas (Bandeja / Chat) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[620px]">
                {/* Lista de Conversaciones (Izquierda) */}
                <div className="lg:col-span-5 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-[650px]">
                    <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
                        <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">
                            Conversaciones ({filteredConversations.length})
                        </span>
                    </div>

                    <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
                        {loading && (
                            <div className="flex justify-center items-center py-24">
                                <RefreshCw className="w-6 h-6 animate-spin text-primary" />
                            </div>
                        )}

                        {!loading && filteredConversations.length === 0 && (
                            <div className="text-center py-20 px-6">
                                <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                                <p className="text-gray-500 font-bold text-sm">No hay conversaciones</p>
                                <p className="text-gray-400 text-xs mt-1">
                                    No se encontraron mensajes con los filtros actuales.
                                </p>
                            </div>
                        )}

                        {!loading &&
                            filteredConversations.map((c) => {
                                const isSelected = c.id === selectedConvId;
                                const statusInfo = STATUS_BADGE_MAP[c.status] || {
                                    label: c.status,
                                    cls: 'bg-gray-100 text-gray-600',
                                };

                                return (
                                    <div
                                        key={c.id}
                                        onClick={() => c.id && setSelectedConvId(c.id)}
                                        className={`p-4 cursor-pointer transition-all flex gap-3 text-left ${
                                            isSelected
                                                ? 'bg-blue-50/70 border-l-4 border-blue-600'
                                                : 'hover:bg-gray-50'
                                        }`}
                                    >
                                        <div className="relative flex-shrink-0">
                                            <div className="w-11 h-11 rounded-full bg-slate-800 text-white font-bold flex items-center justify-center text-sm shadow-sm">
                                                {c.userName ? c.userName.charAt(0).toUpperCase() : 'U'}
                                            </div>
                                            {(c.unreadByAdmin || 0) > 0 && (
                                                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow">
                                                    {c.unreadByAdmin}
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between gap-1 mb-1">
                                                <span className="font-bold text-sm text-gray-900 truncate">
                                                    {c.userName || 'Usuario'}
                                                </span>
                                                <span className="text-[10px] text-gray-400 flex-shrink-0">
                                                    {timeAgo(c.lastMessageAt)}
                                                </span>
                                            </div>

                                            <p className="text-xs font-medium text-gray-800 truncate mb-1">
                                                {c.subject}
                                            </p>

                                            <p className="text-xs text-gray-500 truncate mb-2">
                                                {c.lastMessagePreview || 'Sin mensajes'}
                                            </p>

                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                <span
                                                    className={`text-[9px] px-2 py-0.5 rounded-full font-bold ${statusInfo.cls}`}
                                                >
                                                    {statusInfo.label}
                                                </span>
                                                <span className="text-[9px] px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full font-medium truncate max-w-[120px]">
                                                    {c.category}
                                                </span>
                                                {c.campaignTitle && (
                                                    <span className="text-[9px] px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full font-medium truncate max-w-[130px]">
                                                        {c.campaignTitle}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                    </div>
                </div>

                {/* Vista del Chat / Hilo (Derecha) */}
                <div className="lg:col-span-7 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-[650px]">
                    {!selectedConvId || !activeConversation ? (
                        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-gray-50/50">
                            <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                                <MessageSquare className="w-8 h-8" />
                            </div>
                            <h3 className="font-bold text-gray-800 text-lg">
                                Ninguna conversación seleccionada
                            </h3>
                            <p className="text-gray-500 text-sm max-w-sm mt-1 mb-6">
                                Elige una conversación de la lista lateral para leer y responder, o inicia un nuevo mensaje directo.
                            </p>
                            <button
                                onClick={() => setIsNewModalOpen(true)}
                                className="px-5 py-2.5 bg-primary text-white text-sm font-bold rounded-xl hover:bg-[#008f5b] transition shadow-md shadow-primary/10"
                            >
                                Iniciar nueva conversación
                            </button>
                        </div>
                    ) : (
                        <>
                            {/* Cabecera del Hilo */}
                            <div className="p-4 border-b border-gray-100 bg-white flex flex-col gap-3">
                                <div className="flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-10 h-10 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-sm flex-shrink-0">
                                            {activeConversation.userName
                                                ? activeConversation.userName.charAt(0).toUpperCase()
                                                : 'U'}
                                        </div>
                                        <div className="min-w-0">
                                            <h3 className="font-bold text-gray-900 text-base leading-tight truncate">
                                                {activeConversation.userName}
                                            </h3>
                                            <p className="text-xs text-gray-500 truncate">
                                                {activeConversation.userEmail}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Selector de Estado */}
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-bold text-gray-500 hidden sm:inline">
                                            Estado:
                                        </span>
                                        <select
                                            value={activeConversation.status}
                                            onChange={(e) =>
                                                handleStatusChange(e.target.value as ConversationStatus)
                                            }
                                            aria-label="Estado de la conversación"
                                            className="px-3 py-1.5 text-xs font-bold rounded-xl border border-gray-200 bg-gray-50 text-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
                                        >
                                            <option value="open">Abierto</option>
                                            <option value="waiting_for_user">Esperando usuario</option>
                                            <option value="waiting_for_admin">Esperando admin</option>
                                            <option value="resolved">Resuelto</option>
                                            <option value="closed">Cerrado</option>
                                            <option value="archived">Archivado</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 flex-wrap text-xs pt-1 border-t border-gray-50">
                                    <span className="font-bold text-gray-900">
                                        Asunto: {activeConversation.subject}
                                    </span>
                                    <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded-md font-medium">
                                        {activeConversation.category}
                                    </span>
                                    {activeConversation.campaignTitle && activeConversation.campaignId && (
                                        <Link
                                            to={`/campaign/${activeConversation.campaignId}`}
                                            target="_blank"
                                            className="px-2 py-0.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-md font-medium transition truncate max-w-[250px]"
                                        >
                                            Campaña: {activeConversation.campaignTitle}
                                        </Link>
                                    )}
                                </div>
                            </div>

                            {/* Mensajes (Lista con scroll) */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/60">
                                {loadingMessages && (
                                    <div className="flex justify-center items-center py-20">
                                        <RefreshCw className="w-6 h-6 animate-spin text-primary" />
                                    </div>
                                )}

                                {!loadingMessages &&
                                    messages.map((m, index) => {
                                        const isAdmin = m.senderType === 'admin';
                                        const isLastMessage = index === messages.length - 1;
                                        const isEditing = editingMessageId === m.id;
                                        const prevMsg = index > 0 ? messages[index - 1] : undefined;

                                        return (
                                            <div
                                                key={m.id}
                                                className={`flex ${
                                                    isAdmin ? 'justify-end' : 'justify-start'
                                                } group`}
                                            >
                                                <div
                                                    className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 shadow-sm relative transition-all ${
                                                        isAdmin
                                                            ? 'bg-slate-900 text-white rounded-br-sm'
                                                            : 'bg-white text-gray-900 border border-gray-100 rounded-bl-sm'
                                                    }`}
                                                >
                                                    <div className="flex items-center justify-between gap-4 mb-1">
                                                        <span
                                                            className={`text-[10px] font-bold ${
                                                                isAdmin ? 'text-blue-300' : 'text-primary'
                                                            }`}
                                                        >
                                                            {isAdmin
                                                                ? 'Administración Unidos'
                                                                : m.senderName || 'Usuario'}
                                                        </span>
                                                        <div className="flex items-center gap-1.5">
                                                            {m.edited && (
                                                                <span className={`text-[10px] italic font-normal ${isAdmin ? 'text-blue-300/80' : 'text-gray-400'}`}>
                                                                    (editado)
                                                                </span>
                                                            )}
                                                            <span
                                                                className={`text-[10px] ${
                                                                    isAdmin ? 'text-gray-400' : 'text-gray-400'
                                                                }`}
                                                            >
                                                                {m.createdAt?.seconds
                                                                    ? new Date(
                                                                          m.createdAt.seconds * 1000
                                                                      ).toLocaleString('es-EC', {
                                                                          hour: '2-digit',
                                                                          minute: '2-digit',
                                                                          day: '2-digit',
                                                                          month: 'short',
                                                                      })
                                                                    : 'Ahora'}
                                                            </span>
                                                            {isAdmin && !isEditing && (
                                                                <div className="opacity-80 sm:opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 ml-1 bg-slate-800/80 px-1 py-0.5 rounded-lg border border-slate-700/50">
                                                                    <button
                                                                        onClick={() => handleStartEdit(m)}
                                                                        title="Editar este mensaje"
                                                                        className="p-1 hover:bg-slate-700 rounded text-slate-300 hover:text-white transition"
                                                                    >
                                                                        <Edit3 className="w-3.5 h-3.5" />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => m.id && handleDeleteMsg(m.id, isLastMessage, prevMsg?.message)}
                                                                        title="Eliminar este mensaje"
                                                                        className="p-1 hover:bg-slate-700 rounded text-slate-300 hover:text-red-400 transition"
                                                                    >
                                                                        <Trash2 className="w-3.5 h-3.5" />
                                                                    </button>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {isEditing ? (
                                                        <div className="mt-2 space-y-2">
                                                            <textarea
                                                                value={editingText}
                                                                onChange={(e) => setEditingText(e.target.value)}
                                                                rows={4}
                                                                className="w-full p-3 bg-slate-800 text-white text-sm rounded-xl border border-blue-500/50 outline-none focus:ring-2 focus:ring-blue-500 resize-none font-normal"
                                                                placeholder="Edita el mensaje..."
                                                                autoFocus
                                                            />
                                                            <div className="flex items-center justify-end gap-2">
                                                                <button
                                                                    onClick={handleCancelEdit}
                                                                    disabled={savingEdit}
                                                                    className="px-3 py-1.5 text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition"
                                                                >
                                                                    Cancelar
                                                                </button>
                                                                <button
                                                                    onClick={() => m.id && handleSaveEdit(m.id, isLastMessage)}
                                                                    disabled={savingEdit || !editingText.trim()}
                                                                    className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-xs font-bold rounded-lg transition flex items-center gap-1.5 shadow-md shadow-blue-900/30"
                                                                >
                                                                    {savingEdit ? (
                                                                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                                                    ) : (
                                                                        <Check className="w-3.5 h-3.5" />
                                                                    )}
                                                                    Guardar cambios
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <>
                                                            {m.message && (
                                                                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                                                                    {m.message}
                                                                </p>
                                                            )}
                                                            {/* Fotos adjuntas en el mensaje */}
                                                            {m.attachments && m.attachments.length > 0 && (
                                                                <div
                                                                    className={`mt-2.5 grid gap-2 ${
                                                                        m.attachments.length === 1
                                                                            ? 'grid-cols-1 max-w-[280px]'
                                                                            : 'grid-cols-2 max-w-[360px]'
                                                                    }`}
                                                                >
                                                                    {m.attachments.map((url, idx) => (
                                                                        <div
                                                                            key={idx}
                                                                            onClick={() => setPreviewModalImage(url)}
                                                                            className={`group/img relative rounded-xl overflow-hidden cursor-pointer aspect-video flex items-center justify-center hover:opacity-95 transition shadow-sm ${
                                                                                isAdmin
                                                                                    ? 'border border-slate-700 bg-slate-800'
                                                                                    : 'border border-gray-200 bg-gray-100'
                                                                            }`}
                                                                        >
                                                                            <img
                                                                                src={url}
                                                                                alt={`Adjunto ${idx + 1}`}
                                                                                className="w-full h-full object-cover transition-transform duration-200 group-hover/img:scale-105"
                                                                                loading="lazy"
                                                                            />
                                                                            <div className="absolute inset-0 bg-black/30 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center text-white">
                                                                                <Maximize2 className="w-5 h-5 drop-shadow" />
                                                                            </div>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </>
                                                    )}

                                                    {isAdmin && !isEditing && (
                                                        <div className="text-right mt-1">
                                                            <span className="text-[10px] text-gray-400">
                                                                {m.isReadByUser
                                                                    ? '✓✓ Leído por el usuario'
                                                                    : '✓ Entregado'}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                            </div>

                            {/* Caja de Respuesta con Adjuntos */}
                            <div className="bg-white border-t border-gray-100">
                                {/* Previsualización de imágenes adjuntas antes de enviar */}
                                {attachedPreviews.length > 0 && (
                                    <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 border-b border-gray-100 overflow-x-auto">
                                        {attachedPreviews.map((url, i) => (
                                            <div
                                                key={i}
                                                className="relative w-14 h-14 rounded-lg overflow-hidden border border-gray-200 flex-shrink-0 group"
                                            >
                                                <img
                                                    src={url}
                                                    alt="Adjunto"
                                                    className="w-full h-full object-cover"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveAttachment(i)}
                                                    className="absolute top-0.5 right-0.5 bg-black/70 hover:bg-red-600 text-white p-0.5 rounded-full transition shadow"
                                                    title="Quitar imagen"
                                                >
                                                    <X className="w-3 h-3" />
                                                </button>
                                            </div>
                                        ))}
                                        <span className="text-xs text-slate-500 font-medium ml-1">
                                            {attachedPreviews.length}{' '}
                                            {attachedPreviews.length === 1 ? 'foto lista' : 'fotos listas'}
                                        </span>
                                    </div>
                                )}

                                <div className="p-4 flex items-end gap-2">
                                    {/* Botón para adjuntar foto */}
                                    <label
                                        className={`p-3 border rounded-xl cursor-pointer transition flex items-center justify-center flex-shrink-0 ${
                                            attachedPreviews.length > 0
                                                ? 'bg-blue-50 border-blue-200 text-blue-600'
                                                : 'bg-gray-50 border-gray-200 text-gray-500 hover:text-blue-600 hover:bg-blue-50'
                                        }`}
                                        title="Adjuntar fotos o imágenes"
                                    >
                                        <ImageIcon className="w-5 h-5" />
                                        <input
                                            type="file"
                                            accept="image/*"
                                            multiple
                                            className="hidden"
                                            onChange={handleFileChange}
                                            disabled={sendingReply}
                                        />
                                    </label>

                                    <textarea
                                        rows={2}
                                        value={replyText}
                                        onChange={(e) => setReplyText(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && !e.shiftKey) {
                                                e.preventDefault();
                                                handleSendReply();
                                            }
                                        }}
                                        placeholder="Escribe una respuesta como administrador... (Presiona Enter para enviar)"
                                        className="flex-1 p-3 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
                                    />

                                    <button
                                        onClick={handleSendReply}
                                        disabled={sendingReply || (!replyText.trim() && attachedFiles.length === 0)}
                                        className="px-5 py-3 bg-primary text-white rounded-xl font-bold hover:bg-[#008f5b] transition disabled:opacity-40 flex items-center justify-center flex-shrink-0 gap-1.5 shadow-sm"
                                    >
                                        {sendingReply ? (
                                            <RefreshCw className="w-5 h-5 animate-spin" />
                                        ) : (
                                            <>
                                                <Send className="w-5 h-5" />
                                                <span className="hidden sm:inline text-xs">Enviar</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* Modal Redactar Nueva Conversación */}
            {isNewModalOpen && (
                <div
                    className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                    onClick={(e) => e.target === e.currentTarget && setIsNewModalOpen(false)}
                >
                    <div className="bg-white rounded-2xl w-full max-w-xl shadow-2xl max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b border-gray-100 p-5 flex items-center justify-between z-10">
                            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                <MessageSquare className="w-5 h-5 text-blue-600" />
                                Iniciar Nueva Conversación
                            </h2>
                            <button
                                onClick={() => setIsNewModalOpen(false)}
                                className="p-2 hover:bg-gray-100 rounded-full transition"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            {/* Selector de Usuario */}
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                                    Destinatario (Usuario Registrado) *
                                </label>
                                {selectedUser ? (
                                    <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-xl">
                                        <div className="min-w-0">
                                            <p className="text-sm font-bold text-gray-900 truncate">
                                                {selectedUser.displayName || 'Usuario'}
                                            </p>
                                            <p className="text-xs text-gray-500 truncate">
                                                {selectedUser.email}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => setSelectedUser(null)}
                                            className="text-xs text-red-600 font-bold hover:underline ml-3"
                                        >
                                            Cambiar
                                        </button>
                                    </div>
                                ) : (
                                    <div>
                                        <input
                                            type="text"
                                            placeholder="Buscar usuario por nombre o correo..."
                                            value={userSearch}
                                            onChange={(e) => setUserSearch(e.target.value)}
                                            className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary mb-2"
                                        />
                                        <div className="max-h-36 overflow-y-auto border border-gray-100 rounded-xl divide-y divide-gray-50">
                                            {allUsers
                                                .filter(
                                                    (u) =>
                                                        (u.displayName || '')
                                                            .toLowerCase()
                                                            .includes(userSearch.toLowerCase()) ||
                                                        (u.email || '')
                                                            .toLowerCase()
                                                            .includes(userSearch.toLowerCase())
                                                )
                                                .slice(0, 8)
                                                .map((u) => (
                                                    <div
                                                        key={u.uid}
                                                        onClick={() => {
                                                            setSelectedUser(u);
                                                            setUserSearch('');
                                                        }}
                                                        className="p-2.5 hover:bg-gray-50 cursor-pointer flex items-center justify-between text-sm transition"
                                                    >
                                                        <span className="font-medium text-gray-900 truncate">
                                                            {u.displayName || u.email}
                                                        </span>
                                                        <span className="text-xs text-gray-400 truncate ml-2">
                                                            {u.email}
                                                        </span>
                                                    </div>
                                                ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Campaña Asociada (Opcional) */}
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                                    Campaña Asociada (Opcional)
                                </label>
                                <select
                                    value={selectedCampaignId}
                                    onChange={(e) => setSelectedCampaignId(e.target.value)}
                                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                                >
                                    <option value="">-- Sin campaña asociada --</option>
                                    {allCampaigns.map((camp) => (
                                        <option key={camp.id} value={camp.id}>
                                            {camp.title}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Categoría */}
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                                    Categoría de Asunto *
                                </label>
                                <select
                                    value={newCategory}
                                    onChange={(e) => {
                                        const cat = e.target.value as MessageCategory;
                                        setNewCategory(cat);
                                        const tpl = MESSAGE_TEMPLATES[cat];
                                        if (tpl && !newSubject.trim() && !newBody.trim()) {
                                            setNewSubject(tpl.subject);
                                            setNewBody(tpl.message);
                                        }
                                    }}
                                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                                >
                                    {MESSAGE_CATEGORIES_LIST.map((c) => (
                                        <option key={c} value={c}>
                                            {c}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Plantillas frecuentes editables */}
                            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-2">
                                    <FileText className="w-3.5 h-3.5 text-blue-600" />
                                    <span>Cargar plantilla para editar y personalizar:</span>
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                    {Object.keys(MESSAGE_TEMPLATES).map((catName) => (
                                        <button
                                            key={catName}
                                            type="button"
                                            onClick={() => {
                                                const tpl = MESSAGE_TEMPLATES[catName];
                                                if (tpl) {
                                                    setNewCategory(catName as MessageCategory);
                                                    setNewSubject(tpl.subject);
                                                    setNewBody(tpl.message);
                                                }
                                            }}
                                            className={`text-xs px-2.5 py-1 rounded-lg font-medium transition ${
                                                newCategory === catName
                                                    ? 'bg-blue-600 text-white shadow-sm'
                                                    : 'bg-white text-slate-700 hover:bg-blue-50 border border-slate-200'
                                            }`}
                                        >
                                            {catName}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Asunto */}
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                                    Asunto *
                                </label>
                                <input
                                    type="text"
                                    placeholder="Ej: Verificación médica requerida para tu campaña"
                                    value={newSubject}
                                    onChange={(e) => setNewSubject(e.target.value)}
                                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                                />
                            </div>

                            {/* Primer Mensaje */}
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                                    Mensaje *
                                </label>
                                <textarea
                                    rows={4}
                                    placeholder="Escribe el mensaje detallado para el usuario..."
                                    value={newBody}
                                    onChange={(e) => setNewBody(e.target.value)}
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                                />
                            </div>

                            {/* Adjuntar Fotos / Imágenes */}
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                                    Adjuntar Fotos o Imágenes (Opcional)
                                </label>
                                {newAttachedPreviews.length > 0 && (
                                    <div className="flex items-center gap-2 mb-2 p-2 bg-slate-50 border border-gray-200 rounded-xl overflow-x-auto">
                                        {newAttachedPreviews.map((url, i) => (
                                            <div
                                                key={i}
                                                className="relative w-14 h-14 rounded-lg overflow-hidden border border-gray-200 flex-shrink-0 group"
                                            >
                                                <img
                                                    src={url}
                                                    alt="Adjunto"
                                                    className="w-full h-full object-cover"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveNewAttachment(i)}
                                                    className="absolute top-0.5 right-0.5 bg-black/70 hover:bg-red-600 text-white p-0.5 rounded-full transition shadow"
                                                >
                                                    <X className="w-3 h-3" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                <label className="inline-flex items-center gap-2 px-3.5 py-2 bg-gray-50 border border-gray-200 hover:bg-blue-50 hover:text-blue-600 text-gray-700 text-xs font-bold rounded-xl cursor-pointer transition">
                                    <ImageIcon className="w-4 h-4 text-blue-600" />
                                    <span>Seleccionar fotos</span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        multiple
                                        className="hidden"
                                        onChange={handleNewFileChange}
                                        disabled={submittingNew}
                                    />
                                </label>
                            </div>
                        </div>

                        <div className="p-5 border-t border-gray-100 flex gap-3 justify-end bg-gray-50 rounded-b-2xl">
                            <button
                                onClick={() => setIsNewModalOpen(false)}
                                className="px-5 py-2.5 text-sm font-bold text-gray-600 hover:bg-gray-200 rounded-xl transition"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleCreateConversation}
                                disabled={submittingNew}
                                className="px-6 py-2.5 bg-primary text-white text-sm font-bold rounded-xl hover:bg-[#008f5b] transition disabled:opacity-40 flex items-center gap-2 shadow-md shadow-primary/10"
                            >
                                {submittingNew ? (
                                    <>
                                        <RefreshCw className="w-4 h-4 animate-spin" />
                                        Enviando...
                                    </>
                                ) : (
                                    <>
                                        <Send className="w-4 h-4" />
                                        Enviar Mensaje
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Visor de Imagen Ampliada */}
            {previewModalImage && (
                <div
                    className="fixed inset-0 z-[350] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
                    onClick={() => setPreviewModalImage(null)}
                >
                    <div className="relative max-w-4xl max-h-[90vh] flex flex-col items-center">
                        <button
                            onClick={() => setPreviewModalImage(null)}
                            className="absolute -top-10 right-0 text-white/80 hover:text-white p-1 rounded-full bg-black/50 hover:bg-black/70 transition"
                            title="Cerrar imagen"
                        >
                            <X className="w-6 h-6" />
                        </button>
                        <img
                            src={previewModalImage}
                            alt="Vista previa ampliada"
                            className="max-w-full max-h-[80vh] rounded-2xl object-contain shadow-2xl"
                            onClick={(e) => e.stopPropagation()}
                        />
                        <div className="mt-3 flex items-center gap-3">
                            <a
                                href={previewModalImage}
                                target="_blank"
                                rel="noreferrer"
                                download
                                onClick={(e) => e.stopPropagation()}
                                className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 backdrop-blur"
                            >
                                <Download className="w-4 h-4" />
                                Abrir en pestaña nueva
                            </a>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

/* ─── VISTA DE CONFIGURACIÓN DE CORREO GMAIL (APP PASSWORD) ─── */
const SettingsView = () => {
    const [gmailUser, setGmailUser] = useState('heavencoffee.us@gmail.com');
    const [gmailAppPassword, setGmailAppPassword] = useState('snky pott mqvd gncz');
    const [senderName, setSenderName] = useState('Unidos EC | EcuFund');
    const [testRecipient, setTestRecipient] = useState('heavencoffee.us@gmail.com');
    const [showKey, setShowKey] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [testing, setTesting] = useState(false);
    const [statusBanner, setStatusBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    useEffect(() => {
        getEmailConfig()
            .then((cfg) => {
                if (cfg.gmailUser) setGmailUser(cfg.gmailUser);
                if (cfg.gmailAppPassword) setGmailAppPassword(cfg.gmailAppPassword);
                if (cfg.senderName) setSenderName(cfg.senderName);
                if (cfg.gmailUser) setTestRecipient(cfg.gmailUser);
            })
            .finally(() => setLoading(false));
    }, []);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setStatusBanner(null);
        try {
            await saveEmailConfig({
                gmailUser,
                gmailAppPassword,
                senderName,
            });
            setStatusBanner({
                type: 'success',
                text: '✅ Configuración de Gmail guardada correctamente. Ahora cada vez que apruebes una campaña se enviará el correo automáticamente con los links de redes sociales.',
            });
        } catch (err: any) {
            setStatusBanner({
                type: 'error',
                text: 'Error al guardar la configuración: ' + (err?.message || 'Intenta nuevamente.'),
            });
        } finally {
            setSaving(false);
        }
    };

    const handleTestEmail = async () => {
        if (!gmailUser.trim() || !gmailAppPassword.trim()) {
            setStatusBanner({
                type: 'error',
                text: 'Por favor ingresa tu correo de Gmail y la Contraseña de Aplicación (16 letras) antes de enviar la prueba.',
            });
            return;
        }
        setTesting(true);
        setStatusBanner(null);
        try {
            await saveEmailConfig({ gmailUser, gmailAppPassword, senderName });
            const res = await sendTestGmailEmail({
                to: testRecipient || gmailUser,
                gmailUser,
                gmailAppPassword,
                senderName,
            });
            if (res.ok) {
                setStatusBanner({
                    type: 'success',
                    text: `🎉 ¡Correo de prueba enviado con éxito a ${testRecipient || gmailUser}! Revisa tu bandeja de entrada para ver el diseño con los botones de redes sociales.`,
                });
            } else {
                setStatusBanner({
                    type: 'error',
                    text: `❌ No se pudo enviar el correo: ${res.error}`,
                });
            }
        } catch (err: any) {
            setStatusBanner({
                type: 'error',
                text: `❌ Error al probar correo: ${err?.message || 'Error desconocido'}`,
            });
        } finally {
            setTesting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center py-20">
                <RefreshCw className="animate-spin text-primary w-6 h-6" />
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-6 sm:p-8 text-white flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center text-primary">
                            <Mail className="w-6 h-6 text-emerald-400" />
                        </div>
                        <div>
                            <h2 className="text-xl font-black">Correo Automático con Gmail (App Password)</h2>
                            <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                                Envía correos automáticos cuando apruebes una campaña con enlaces para compartir en redes sociales
                            </p>
                        </div>
                    </div>
                    <a
                        href="https://myaccount.google.com/apppasswords"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 border border-white/15"
                    >
                        <KeyRound className="w-4 h-4 text-amber-400" />
                        Crear App Password en Google ↗
                    </a>
                </div>

                <div className="p-6 sm:p-8 space-y-6">
                    {statusBanner && (
                        <div
                            className={`p-4 rounded-2xl border text-xs sm:text-sm font-medium flex items-start gap-3 ${
                                statusBanner.type === 'success'
                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                    : 'bg-red-50 border-red-200 text-red-800'
                            }`}
                        >
                            {statusBanner.type === 'success' ? (
                                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                            ) : (
                                <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                            )}
                            <div>{statusBanner.text}</div>
                        </div>
                    )}

                    {/* Guía rápida para obtener la App Key de Gmail */}
                    <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-5 space-y-2.5">
                        <h3 className="text-sm font-black text-blue-950 flex items-center gap-2">
                            <KeyRound className="w-4 h-4 text-blue-600" />
                            ¿Cómo obtener tu Contraseña de Aplicación (App Key) de Gmail en 1 minuto?
                        </h3>
                        <ol className="text-xs text-blue-900 space-y-1.5 list-decimal list-inside leading-relaxed">
                            <li>
                                Entra a tu cuenta de Google en{' '}
                                <a
                                    href="https://myaccount.google.com/apppasswords"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-bold underline text-blue-700"
                                >
                                    myaccount.google.com/apppasswords
                                </a>{' '}
                                (requiere tener activa la Verificación en 2 pasos).
                            </li>
                            <li>
                                Escribe un nombre para la app, por ejemplo: <strong>Unidos EC</strong> y pulsa <strong>Crear</strong>.
                            </li>
                            <li>
                                Google te mostrará un código de <strong>16 letras</strong> (ejemplo: <code className="bg-white px-1.5 py-0.5 rounded border">abcd efgh ijkl mnop</code>).
                            </li>
                            <li>
                                Pega ese código abajo en el campo <strong>Contraseña de Aplicación (App Key)</strong> y guarda. (También puedes ponerlo en el archivo <code className="bg-white px-1.5 py-0.5 rounded border">.env</code> como <code className="bg-white px-1.5 py-0.5 rounded border">GMAIL_APP_PASSWORD</code>).
                            </li>
                        </ol>
                    </div>

                    <form onSubmit={handleSave} className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                                    Correo de Gmail Remitente *
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={gmailUser}
                                    onChange={(e) => setGmailUser(e.target.value)}
                                    placeholder="ueservicesllc1@gmail.com"
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                                    Nombre Visible del Remitente
                                </label>
                                <input
                                    type="text"
                                    value={senderName}
                                    onChange={(e) => setSenderName(e.target.value)}
                                    placeholder="Unidos EC | EcuFund"
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                                Contraseña de Aplicación de Google (App Password de 16 letras) *
                            </label>
                            <div className="relative">
                                <input
                                    type={showKey ? 'text' : 'password'}
                                    required
                                    value={gmailAppPassword}
                                    onChange={(e) => setGmailAppPassword(e.target.value)}
                                    placeholder="xxxx xxxx xxxx xxxx"
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-mono focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition pr-24"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowKey(!showKey)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-500 hover:text-gray-800 px-2 py-1 rounded bg-gray-100"
                                >
                                    {showKey ? 'Ocultar' : 'Mostrar'}
                                </button>
                            </div>
                            <p className="text-[11px] text-gray-500 mt-1">
                                Puedes pegarla con o sin espacios; el sistema limpia los espacios automáticamente.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-gray-100">
                            <button
                                type="submit"
                                disabled={saving}
                                className="px-6 py-3 bg-primary hover:bg-[#008f5b] text-white font-bold rounded-xl text-sm shadow-lg shadow-primary/20 transition flex items-center gap-2 disabled:opacity-50"
                            >
                                {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                                {saving ? 'Guardando...' : 'Guardar Configuración'}
                            </button>

                            <div className="flex items-center gap-2 flex-wrap">
                                <input
                                    type="email"
                                    value={testRecipient}
                                    onChange={(e) => setTestRecipient(e.target.value)}
                                    placeholder="Correo para prueba..."
                                    className="px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs outline-none focus:border-primary w-56"
                                />
                                <button
                                    type="button"
                                    onClick={handleTestEmail}
                                    disabled={testing}
                                    className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition flex items-center gap-1.5 disabled:opacity-50"
                                >
                                    {testing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                                    {testing ? 'Enviando prueba...' : 'Enviar Correo de Prueba'}
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;

