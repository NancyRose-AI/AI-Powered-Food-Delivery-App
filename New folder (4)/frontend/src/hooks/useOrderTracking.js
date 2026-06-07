import { useEffect, useState, useCallback } from 'react';
import { getSocket, trackOrder, SOCKET_EVENTS } from '../services/socket';

export const useOrderTracking = (orderId, onStatusChange) => {
  const [status, setStatus] = useState(null);
  const [location, setLocation] = useState(null);
  const [snapshot, setSnapshot] = useState(null);

  const handleStatus = useCallback(
    (payload) => {
      if (payload.orderId !== orderId) return;
      setStatus(payload.status);
      onStatusChange?.(payload);
    },
    [orderId, onStatusChange]
  );

  const handleLocation = useCallback(
    (payload) => {
      if (payload.orderId !== orderId) return;
      setLocation({ lat: payload.latitude, lng: payload.longitude });
    },
    [orderId]
  );

  const handleSnapshot = useCallback(
    (payload) => {
      if (payload.orderId !== orderId) return;
      setSnapshot(payload);
      setStatus(payload.status);
      if (payload.deliveryLocation) {
        setLocation({
          lat: payload.deliveryLocation.latitude,
          lng: payload.deliveryLocation.longitude
        });
      }
    },
    [orderId]
  );

  useEffect(() => {
    if (!orderId) return undefined;

    trackOrder(orderId);
    const socket = getSocket();
    if (!socket) return undefined;

    socket.on(SOCKET_EVENTS.ORDER_STATUS, handleStatus);
    socket.on(SOCKET_EVENTS.DELIVERY_LOCATION, handleLocation);
    socket.on(SOCKET_EVENTS.ORDER_SNAPSHOT, handleSnapshot);

    return () => {
      socket.off(SOCKET_EVENTS.ORDER_STATUS, handleStatus);
      socket.off(SOCKET_EVENTS.DELIVERY_LOCATION, handleLocation);
      socket.off(SOCKET_EVENTS.ORDER_SNAPSHOT, handleSnapshot);
    };
  }, [orderId, handleStatus, handleLocation, handleSnapshot]);

  return { status, location, snapshot };
};
