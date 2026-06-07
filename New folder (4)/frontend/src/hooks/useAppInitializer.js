import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { listRestaurants } from '../features/restaurant/restaurantSlice';
import { getCart } from '../features/cart/cartSlice';

const useAppInitializer = () => {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        const tasks = [
          dispatch(listRestaurants({ page: 1, limit: 50 }))
        ];

        if (isAuthenticated) {
          tasks.push(dispatch(getCart()));
        }

        await Promise.allSettled(tasks);
      } catch (error) {
        console.error('Failed to initialize application data:', error);
      }
    };

    initializeApp();
  }, [dispatch, isAuthenticated]);
};

export default useAppInitializer;
