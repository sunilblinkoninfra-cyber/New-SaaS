import { cn, getInitials } from '../../lib/utils';

interface AvatarProps {
  src?: string;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export function Avatar({ src, name, size = 'md', className }: AvatarProps) {
  const sizes = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-12 w-12 text-base',
    xl: 'h-16 w-16 text-lg',
  };

  const initials = getInitials(name);

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={cn(
          'rounded-full object-cover',
          sizes[size],
          className
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        'rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-medium',
        sizes[size],
        className
      )}
    >
      {initials}
    </div>
  );
}

interface AvatarGroupProps {
  users: { name: string; avatarUrl?: string }[];
  max?: number;
  size?: 'sm' | 'md' | 'lg';
}

export function AvatarGroup({ users, max = 4, size = 'md' }: AvatarGroupProps) {
  const visible = users.slice(0, max);
  const remaining = users.length - max;

  const sizes = {
    sm: 'h-6 w-6 text-xs -ml-2',
    md: 'h-8 w-8 text-xs -ml-2',
    lg: 'h-10 w-10 text-sm -ml-3',
  };

  const countSizes = {
    sm: 'h-6 w-6 text-xs',
    md: 'h-8 w-8 text-xs',
    lg: 'h-10 w-10 text-xs',
  };

  return (
    <div className="flex items-center">
      {visible.map((user, index) => (
        <div
          key={index}
          className={cn(
            'rounded-full border-2 border-white',
            sizes[size],
            index > 0 && 'border'
          )}
          style={{ marginLeft: index > 0 ? -8 : 0 }}
        >
          <Avatar src={user.avatarUrl} name={user.name} size={size} />
        </div>
      ))}
      {remaining > 0 && (
        <div
          className={cn(
            'rounded-full bg-gray-100 text-gray-600 flex items-center justify-center font-medium border-2 border-white',
            countSizes[size]
          )}
          style={{ marginLeft: -8 }}
        >
          +{remaining}
        </div>
      )}
    </div>
  );
}