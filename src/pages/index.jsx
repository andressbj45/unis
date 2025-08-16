import Layout from "./Layout.jsx";

import AdminDashboard from "./AdminDashboard";

import OrderUniforms from "./OrderUniforms";

import BulkOrder from "./BulkOrder";

import StaffDashboard from "./StaffDashboard";

import MyOrders from "./MyOrders";

import ManagerDashboard from "./ManagerDashboard";

import AdminOrders from "./AdminOrders";

import ManageCodes from "./ManageCodes";

import ManageUsers from "./ManageUsers";

import OrderConfirmation from "./OrderConfirmation";

import ManageCatalog from "./ManageCatalog";

import AdminSupport from "./AdminSupport";

import ClinicOrders from "./ClinicOrders";

import CMInvoices from "./CMInvoices";

import CMSupport from "./CMSupport";

import StaffSupport from "./StaffSupport";

import ManageLocations from "./ManageLocations";

import ManagerSupport from "./ManagerSupport";

import Clients from "./Clients";

import Research from "./Research";

import Archive from "./Archive";

import Reports from "./Reports";

import Profile from "./Profile";

import DummyOrderConfirmation from "./DummyOrderConfirmation";

import ClinicOrderConfirmation from "./ClinicOrderConfirmation";

import OrderReceipt from "./OrderReceipt";

import AdminViewOrder from "./AdminViewOrder";

import AdminViewCode from "./AdminViewCode";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    AdminDashboard: AdminDashboard,
    
    OrderUniforms: OrderUniforms,
    
    BulkOrder: BulkOrder,
    
    StaffDashboard: StaffDashboard,
    
    MyOrders: MyOrders,
    
    ManagerDashboard: ManagerDashboard,
    
    AdminOrders: AdminOrders,
    
    ManageCodes: ManageCodes,
    
    ManageUsers: ManageUsers,
    
    OrderConfirmation: OrderConfirmation,
    
    ManageCatalog: ManageCatalog,
    
    AdminSupport: AdminSupport,
    
    ClinicOrders: ClinicOrders,
    
    CMInvoices: CMInvoices,
    
    CMSupport: CMSupport,
    
    StaffSupport: StaffSupport,
    
    ManageLocations: ManageLocations,
    
    ManagerSupport: ManagerSupport,
    
    Clients: Clients,
    
    Research: Research,
    
    Archive: Archive,
    
    Reports: Reports,
    
    Profile: Profile,
    
    DummyOrderConfirmation: DummyOrderConfirmation,
    
    ClinicOrderConfirmation: ClinicOrderConfirmation,
    
    OrderReceipt: OrderReceipt,
    
    AdminViewOrder: AdminViewOrder,
    
    AdminViewCode: AdminViewCode,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<AdminDashboard />} />
                
                
                <Route path="/AdminDashboard" element={<AdminDashboard />} />
                
                <Route path="/OrderUniforms" element={<OrderUniforms />} />
                
                <Route path="/BulkOrder" element={<BulkOrder />} />
                
                <Route path="/StaffDashboard" element={<StaffDashboard />} />
                
                <Route path="/MyOrders" element={<MyOrders />} />
                
                <Route path="/ManagerDashboard" element={<ManagerDashboard />} />
                
                <Route path="/AdminOrders" element={<AdminOrders />} />
                
                <Route path="/ManageCodes" element={<ManageCodes />} />
                
                <Route path="/ManageUsers" element={<ManageUsers />} />
                
                <Route path="/OrderConfirmation" element={<OrderConfirmation />} />
                
                <Route path="/ManageCatalog" element={<ManageCatalog />} />
                
                <Route path="/AdminSupport" element={<AdminSupport />} />
                
                <Route path="/ClinicOrders" element={<ClinicOrders />} />
                
                <Route path="/CMInvoices" element={<CMInvoices />} />
                
                <Route path="/CMSupport" element={<CMSupport />} />
                
                <Route path="/StaffSupport" element={<StaffSupport />} />
                
                <Route path="/ManageLocations" element={<ManageLocations />} />
                
                <Route path="/ManagerSupport" element={<ManagerSupport />} />
                
                <Route path="/Clients" element={<Clients />} />
                
                <Route path="/Research" element={<Research />} />
                
                <Route path="/Archive" element={<Archive />} />
                
                <Route path="/Reports" element={<Reports />} />
                
                <Route path="/Profile" element={<Profile />} />
                
                <Route path="/DummyOrderConfirmation" element={<DummyOrderConfirmation />} />
                
                <Route path="/ClinicOrderConfirmation" element={<ClinicOrderConfirmation />} />
                
                <Route path="/OrderReceipt" element={<OrderReceipt />} />
                
                <Route path="/AdminViewOrder" element={<AdminViewOrder />} />
                
                <Route path="/AdminViewCode" element={<AdminViewCode />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}