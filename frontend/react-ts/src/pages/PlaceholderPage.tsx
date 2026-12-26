interface PlaceHolderPageProps{
    title: string;
}

export default function PlaceHolderPageProps({
    title,
}: PlaceHolderPageProps){
    return(
        <div>
            <h1 className="text-2xl font-bold text-slate-800">{title}</h1>
            
            <p className="mt-2 text-slate-500">Fitur ini akan dikembangkan ke fitur berikutnya</p>
        </div>
    )
}