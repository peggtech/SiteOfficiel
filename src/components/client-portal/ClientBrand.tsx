export function ClientBrand({ width = 180, priority = false }: { width?: number; priority?: boolean }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-[7px]" style={{ width }} aria-label="PeggTech, votre espace client">
      <img
        src="/assets/img/peggtech-symbol.png"
        alt=""
        width={46}
        height={46}
        fetchPriority={priority ? 'high' : 'auto'}
        className="h-[30px] w-[30px] shrink-0 object-contain sm:h-[36px] sm:w-[36px]"
        style={{ filter: 'hue-rotate(198deg) saturate(.88)' }}
      />
      <span className="relative flex min-w-0 flex-col items-start leading-none">
        <strong className="flex font-[Orbitron,sans-serif] text-[13px] font-bold uppercase tracking-[-.45px] sm:text-[16px]">
          <span className="text-white">Pegg</span><span className="text-[#c85716]">Tech</span>
        </strong>
        <small className="mt-[3px] w-full whitespace-nowrap text-center font-[Orbitron,sans-serif] text-[5px] font-bold uppercase leading-none tracking-[.2px] text-[#c85716] sm:text-[6px]">
          Votre espace client
        </small>
      </span>
    </span>
  );
}
