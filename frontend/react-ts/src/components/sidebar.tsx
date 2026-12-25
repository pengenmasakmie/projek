import { NavLink } from 'react-router-dom';

import {
    LayoutDashboard,
    Map,
    Layers,
    ChartColumn, 
    Search, 
    Settings,
    MapPinned,
} from 'lucide-react'

const navigation = [
    {
        name:'Bangetayu Wetan Dashboard',
        path:'/',
        icon:LayoutDashboard,
    },
    {
        name: 'Peta Interaktif',
        path: '/map',
        icon: Map,
    },
    {
        name: 'Manajemen Layer',
        path: '/layers',
        icon: Layers,
    },
    {
        name: 'Statistik',
        path: '/statistics',
        icon: ChartColumn,
    },
    {
        name: 'Pencarian',
        path: '/search',
        icon: Search,
    },
    {
        name: 'Pengaturan',
        path: '/settings',
        icon: Settings,
    },
];

export default function Sidebar(){
    return (
        <aside className='flex h-screen w-64 flex-col border-r border-slate-200 bg-white'>
            <div className='flex h-16 items-center gap-3 border-b px-6'>
                <MapPinned className='h-7 w-7 text-emerald-600' />
                <div>
                    <h1 className='font-bold text-slate-700'>
                        Bangetayu Wetan WebGIS
                    </h1>

                    <p className='text-xs text-slate-400'>
                        Geospatial Dashboard
                    </p>
                </div>
            </div>

            <nav className='flex-1 space-y-1 p-4'>
                <p className='mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400'>
                </p>

                {navigation.map((item) => {
                    const Icon = item.icon;
                    return(
                        <NavLink 
                            key={item.path}
                            to={item.path}
                            end={item.path === '/'}
                            className={({ isActive }: { isActive: boolean }) =>
                                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition-colors ${isActive
                                    ? 'bg-emerald-50 font-semibold text-emerald-700'
                                    : 'text-slate-600 hover:bg-slate-100'
                                }`
                            }
                        >
                            <Icon className='h-5 w-5' />
                            <span>{item.name}</span>
                        </NavLink>
                    )
                })}
            </nav>

            <div className="border-t p-4">
        <p className="text-xs text-slate-400">
          Village WebGIS
        </p>

        <p className="text-xs text-slate-500">
          Version 1.0.0
        </p>
      </div>
        </aside>
    )
}


