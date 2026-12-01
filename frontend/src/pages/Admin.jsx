
import { useState } from 'react';
import { PageHeader } from '../components/ui';
import AdminProducts from './admin/AdminProducts';
import AdminInventory from './admin/AdminInventory';
import {
    OrdersTab,
    PaymentsTab,
    ShipmentsTab
} from './admin/AdminOperations';

const TABS = [
    {
        id: 'products',
        label: 'Products',
        Component: AdminProducts
    },
    {
        id: 'inventory',
        label: 'Inventory',
        Component: AdminInventory
    },
    {
        id: 'orders',
        label: 'Orders',
        Component: OrdersTab
    },
    {
        id: 'shipments',
        label: 'Shipments',
        Component: ShipmentsTab
    },
    {
        id: 'payments',
        label: 'Payments',
        Component: PaymentsTab
    }
];

export default function Admin() {
    const [tab, setTab] = useState('products');

    const Active = TABS.find((item) => item.id === tab).Component;

    return (
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
            <PageHeader
                title="Admin dashboard"
                subtitle="Manage catalogue, stock, orders and fulfilment"
            />

            <div className="mb-6 flex gap-1 overflow-x-auto border-b border-slate-200">
                {TABS.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => setTab(item.id)}
                        className={`whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition ${
                            tab === item.id
                                ? 'border-brand-600 text-brand-700'
                                : 'border-transparent text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        {item.label}
                    </button>
                ))}
            </div>

            <Active key={tab} />
        </div>
    );
}
