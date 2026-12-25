import { Bell, UserCircle } from 'lucide-react'

export default function Navbar(){
    return(
        <header className='flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6'>
            <div>
                <h2 className='text-lg font-semibold text-slate-800'>
                    Bangetayu Wetan WebGIS
                </h2>

                <p className='text-xs text-slate-500'>
                    Geographic Information System
                </p>
            </div>

            <div className='flex items-center gap-5'>
                <button 
                type="button"
                aria-label="Notifications"
                className='text-slate-600 hover:text-emerald-400'
                    >
                    <Bell size={25}></Bell>
                </button>

                <div className='flex items-center gap-2'>
                    <UserCircle size={30} className='text-slate-500'></UserCircle>
                    <div>
                        <p className='text-sm font-semibold text-slate-700'>
                            Adminitrator
                        </p>

                        <p className='text-xs text-slate-500'>
                            Admin
                        </p>
                    </div>
                
                </div>


            </div>
        </header>
    )
}