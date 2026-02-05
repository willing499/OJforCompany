import React from 'react';

interface ProtectedImageProps {
  src: string;
  alt: string;
  className?: string;
  title?: string;
  onError?: (e: React.SyntheticEvent<HTMLImageElement, Event>) => void;
}

const ProtectedImage: React.FC<ProtectedImageProps> = ({ src, alt, className, title, onError }) => {
  const handleContextMenu = (e: React.MouseEvent<HTMLImageElement>) => {
    e.preventDefault();
    return false;
  };

  const handleDragStart = (e: React.DragEvent<HTMLImageElement>) => {
    e.preventDefault();
    return false;
  };

  const handleSelectStart = (e: React.SyntheticEvent) => {
    e.preventDefault();
    return false;
  };

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      title={title}
      onError={onError}
      onContextMenu={handleContextMenu}
      onDragStart={handleDragStart}
      onSelectStart={handleSelectStart}
      draggable={false}
      style={{ userSelect: 'none', WebkitUserSelect: 'none', pointerEvents: 'auto' }}
    />
  );
};

export default ProtectedImage;

