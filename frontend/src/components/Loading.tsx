interface LoadingProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
  fullScreen?: boolean;
}

export default function Loading({ size = 'md', text, fullScreen = false }: LoadingProps) {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12'
  };

  const containerClasses = fullScreen 
    ? 'min-h-screen flex items-center justify-center'
    : 'flex items-center justify-center p-4';

  return (
    <div className={containerClasses} role="status" aria-live="polite">
      <div className="flex flex-col items-center space-y-2">
        <div className={`${sizeClasses[size]} animate-spin rounded-full border-2 border-gray-300 border-t-primary-600`} />
        {text && (
          <p className="text-sm text-gray-600" aria-label={text}>
            {text}
          </p>
        )}
      </div>
      <span className="sr-only">Loading...</span>
    </div>
  );
}