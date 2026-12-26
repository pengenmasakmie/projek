import {
    Layers,
    Building2,
    Route, 
    Trees,
} from 'lucide-react'


const statistics = [
    {
        title : 'Total Layer',
        value : '5',
        description : 'Layer Tersedia',
        icon : Layers,
    },
    {
        title : 'Bangunan',
        value : '-',
        description : 'Jumlah Fitur',
        icon : Building2,
    },
    {
        title : 'Jalan',
        value : '-',
        description : 'Layer Tersedia',
        icon : Route,
    },
    {
        title : 'Perkebunan',
        value : '-',
        description : 'Layer Tersedia',
        icon : Trees,
    },
];

export default function Dashboard() {
    return(
        <div className='space-y-6'>
            <div>
                <h1 className='text-2-xl font-bold text-slate-800'>
                    Dashboard
                </h1>
                <p className='grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4'>
                    Ringkasan Informasi Data Spasial Desa
                </p>
            </div>

            <div className='grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4'>
                {statistics.map((item) => {
                    const Icon = item.icon;
                    return (
                        <div key={item.title} className='rounded-xl border border-slate-200 bg-white p-5 shadow-sm'>
                            <div>
                                <p className='text-sm text-slate-500'>
                                    {item.title}
                                </p>

                                <h2 className='mt-2 text-2xl font-bold text-slate-800'>
                                    {item.value}
                                </h2>

                                <p className='mt-1 text-xs text-slate-400'>
                                    {item.value}
                                </p>
                                
                                <div className="rounded-lg bg-emerald-50 p-3">
                                    <Icon className="text-emerald-600" size={24} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>

        

    )
}