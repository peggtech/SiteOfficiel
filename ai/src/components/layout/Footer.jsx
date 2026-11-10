import { Briefcase as Linkedin, MessageCircle as Twitter, Camera as Instagram, Palette as Dribbble } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-ink-950 border-t border-white/5 pt-24 pb-8" id="contact">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-8 mb-24">
          
          {/* Col 1 */}
          <div className="col-span-1 border-r-0 md:border-r md:border-white/5 pr-8">
            <div className="group inline-flex items-center gap-3 mb-6 relative" data-cursor="hover">
              <img src="/logo.png" alt="Logo PeggAI" className="w-11 h-11 object-contain" />
              <span className="font-display text-3xl font-bold tracking-tight text-white group-hover:text-signal transition-colors duration-500">PeggAI</span>
              <div className="absolute top-1/2 left-full ml-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-2 transition-all duration-300 text-mist-900 text-xs text-nowrap">
                Service IA de PeggTech
              </div>
            </div>
            <p className="text-mist-900 text-sm mb-8 leading-relaxed max-w-xs">
              L’IA sans compteur de tokens.<br/>Une solution de PeggTech.
            </p>
            <div className="flex gap-4 text-mist-900">
              <a href="#" className="hover:text-white transition-colors p-2 -ml-2 rounded-full hover:bg-white/5"><Linkedin size={20} /></a>
              <a href="#" className="hover:text-white transition-colors p-2 rounded-full hover:bg-white/5"><Twitter size={20} /></a>
              <a href="#" className="hover:text-white transition-colors p-2 rounded-full hover:bg-white/5"><Instagram size={20} /></a>
              <a href="#" className="hover:text-white transition-colors p-2 rounded-full hover:bg-white/5"><Dribbble size={20} /></a>
            </div>
          </div>

          {/* Col 2 */}
          <div className="col-span-1">
            <h4 className="font-mono text-xs text-signal uppercase tracking-widest mb-6">PeggAI</h4>
            <ul className="flex flex-col gap-4 text-sm text-mist-500">
              <li><a href="#services" className="hover:text-white transition-colors" data-cursor="text">La plateforme</a></li>
              <li><a href="#process" className="hover:text-white transition-colors" data-cursor="text">Architecture</a></li>
              <li><a href="#work" className="hover:text-white transition-colors" data-cursor="text">Intégrations</a></li>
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
            <a href="#" className="hover:text-white">Politique de confidentialité</a>
            <span>·</span>
            <a href="#" className="hover:text-white">Conditions</a>
            <span>·</span>
            <a href="#" className="hover:text-white">Plan du site</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
