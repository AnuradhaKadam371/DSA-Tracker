import { motion } from 'framer-motion';
import { useUIStore } from '../../store/uiStore';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

export default function PageWrapper({ children, title, subtitle }) {
  const { sidebarOpen } = useUIStore();

  return (
    <div className="min-h-screen bg-primary">
      <Sidebar />
      <div className={`transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
        <Navbar />
        <motion.main
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="p-6 max-w-7xl mx-auto"
        >
          {(title || subtitle) && (
            <div className="mb-6">
              {title && <h1 className="text-2xl font-bold">{title}</h1>}
              {subtitle && <p className="text-text-secondary mt-1">{subtitle}</p>}
            </div>
          )}
          {children}
        </motion.main>
      </div>
    </div>
  );
}
