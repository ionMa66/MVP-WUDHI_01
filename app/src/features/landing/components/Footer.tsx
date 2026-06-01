import { Store, Mail, HelpCircle, FileText, Shield } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-100 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-[#6d28d9] font-extrabold text-xl tracking-tight">WUDHI</span>
            </div>
            <p className="text-sm text-gray-500 leading-relaxed">
              Marketplace minimalista para vendedores modernos. Crea tu catálogo en minutos.
            </p>
          </div>

          {/* Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider">Legal</h4>
            <div className="space-y-2">
              <a href="#" className="flex items-center gap-2 text-sm text-gray-500 hover:text-[#6d28d9] transition-colors">
                <FileText className="h-4 w-4" />
                Términos de uso
              </a>
              <a href="#" className="flex items-center gap-2 text-sm text-gray-500 hover:text-[#6d28d9] transition-colors">
                <Shield className="h-4 w-4" />
                Privacidad
              </a>
              <a href="#" className="flex items-center gap-2 text-sm text-gray-500 hover:text-[#6d28d9] transition-colors">
                <HelpCircle className="h-4 w-4" />
                Ayuda
              </a>
              <a href="#" className="flex items-center gap-2 text-sm text-gray-500 hover:text-[#6d28d9] transition-colors">
                <Mail className="h-4 w-4" />
                Contacto
              </a>
            </div>
          </div>

          {/* Social */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider">Redes</h4>
            <div className="flex gap-3">
              <a href="#" className="p-2.5 rounded-lg bg-gray-50 hover:bg-violet-50 text-gray-400 hover:text-[#6d28d9] transition-all">
                <Store className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-100 mt-8 pt-6 text-center">
          <p className="text-xs text-gray-400">
            &copy; 2025 WUDHI. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
