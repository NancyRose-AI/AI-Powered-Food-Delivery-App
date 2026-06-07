import { useEffect } from 'react';
import { useSelector } from 'react-redux';

export const useTheme = () => {
  const theme = useSelector((state) => state.ui.theme);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);
};
