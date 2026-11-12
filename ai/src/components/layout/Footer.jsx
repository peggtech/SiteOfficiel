function SocialIcon({ network }) {
  if (network === 'instagram') {
    return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="18" cy="6" r=".8" fill="currentColor" /></svg>
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="currentColor"><path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2ZM8.34 18H5.67V9.4h2.67ZM7 8.22a1.55 1.55 0 1 1 .02-3.1A1.55 1.55 0 0 1 7 8.22ZM18.34 18h-2.67v-4.18c0-1-.02-2.28-1.39-2.28-1.39 0-1.6 1.08-1.6 2.2V18H10V9.4h2.56v1.17h.04a2.8 2.8 0 0 1 2.52-1.39c2.7 0 3.2 1.78 3.2 4.1Z" /></svg>
}

export default function Footer() {
  return (
    <footer className="bg-ink-950 border-t border-white/5 pt-24 pb-8" id="contact">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-8 mb-24">
          
          {/* Col 1 */}
          <div className="col-span-1 border-r-0 md:border-r md:border-white/5 pr-8">
            <div className="group inline-flex items-center gap-3 mb-6 relative" data-cursor="hover">
              <img src="/peggai-avatar.webp" alt="" width="44" height="44" loading="lazy" decoding="async" className="w-11 h-11 object-contain" />
              <span className="font-display text-3xl font-bold tracking-tight text-white group-hover:text-signal transition-colors duration-500">PeggAI</span>
              <div className="absolute top-1/2 left-full ml-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-2 transition-all duration-300 text-mist-900 text-xs text-nowrap">
                Service IA de PeggTech
              </div>
            </div>
            <p className="text-mist-900 text-sm mb-8 leading-relaxed max-w-xs">
              L’IA sans compteur de tokens.<br/>Une solution de PeggTech.
            </p>
            <div className="flex gap-4 text-mist-900">
              <a href="https://www.linkedin.com/company/peggtech" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn PeggTech" className="hover:text-white transition-colors p-2 -ml-2 rounded-full hover:bg-white/5"><SocialIcon network="linkedin" /></a>
              <a href="https://instagram.com/peggtech" target="_blank" rel="noopener noreferrer" aria-label="Instagram PeggTech" className="hover:text-white transition-colors p-2 rounded-full hover:bg-white/5"><SocialIcon network="instagram" /></a>
            </div>
          </div>

          {/* Col 2 */}
          <div className="col-span-1">
            <h4 className="font-mono text-xs text-signal uppercase tracking-widest mb-6">PeggAI</h4>
            <ul className="flex flex-col gap-4 text-sm text-mist-500">
              <li><a href="#services" className="hover:text-white transition-colors" data-cursor="text">La plateforme</a></li>
              <li><a href="#process" className="hover:text-white transition-colors" data-cursor="text">Architecture</a></li>
              <li><a href="#integrations" className="hover:text-white transition-colors" data-cursor="text">Technologies</a></li>
              <li><a href="#pricing" className="hover:text-white transition-colors" data-cursor="text">Abonnement</a></li>
              <li><a href="#faq" className="hover:text-white transition-colors" data-cursor="text">Questions fréquentes</a></li>
            </ul>
          </div>

          {/* Col 3 */}
          <div className="col-span-1">
            <h4 className="font-mono text-xs text-signal uppercase tracking-widest mb-6">Ressources</h4>
            <ul className="flex flex-col gap-4 text-sm text-mist-500">
              <li><a href="#about" className="hover:text-white transition-colors" data-cursor="text">À propos de PeggAI</a></li>
              <li><a href="#team" className="hover:text-white transition-colors" data-cursor="text">Écosystème</a></li>
              <li><a href="#blog" className="hover:text-white transition-colors" data-cursor="text">Documentation</a></li>
              <li><a href="#faq" className="hover:text-white transition-colors" data-cursor="text">Sécurité</a></li>
              <li><a href="https://peggtech.com" className="hover:text-white transition-colors" data-cursor="text">PeggTech</a></li>
            </ul>
          </div>

          {/* Col 4 */}
          <div className="col-span-1">
            <h4 className="font-mono text-xs text-signal uppercase tracking-widest mb-6">Domaines</h4>
            <div className="flex flex-col gap-4 text-sm text-mist-500">
              <a href="https://ai.peggtech.com" className="hover:text-white transition-colors" data-cursor="hover">ai.peggtech.com</a>
              <a href="https://peggtech.com" className="hover:text-white transition-colors" data-cursor="hover">peggtech.com</a>
              <p className="mt-4 text-mist-700 leading-relaxed">
                Interface PeggAI<br/>
                Modèles d’intelligence artificielle · PeggTech
              </p>
              <a href="#process" className="text-signal hover:underline mt-2 inline-block" data-cursor="hover">Voir l’architecture →</a>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-mono text-mist-900">
          <p>© <span title="Notre année de fondation, et toujours en pleine croissance." className="cursor-help hover:text-signal transition-colors">2025</span> PeggAI. Tous droits réservés.</p>
          <p>Construit avec <span className="text-neon">♥</span> par PeggTech</p>
          <div className="flex gap-4">
              <a href="mailto:contact@peggtech.com" className="hover:text-white">Contacter PeggTech</a>
              <span>·</span>
              <a href="https://ai.peggtech.com/sitemap.xml" className="hover:text-white">Plan du site</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
