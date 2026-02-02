import { memo } from 'react';
import Sidebar from './Sidebar';

const Layout = memo(({ children }) => {
  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        {children}
      </div>
    </div>
  );
});

Layout.displayName = 'Layout';

export default Layout;
