import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { ChevronDown } from 'lucide-react';

interface SelectProps {
  value?: string;
  onValueChange?: (value: string) => void;
  children: React.ReactNode;
  disabled?: boolean;
  className?: string;
}

export function Select({ 
  value, 
  onValueChange, 
  children, 
  disabled = false,
  className 
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedValue, setSelectedValue] = useState(value || '');
  const selectRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSelectedValue(value || '');
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const handleSelect = (newValue: string) => {
    setSelectedValue(newValue);
    onValueChange?.(newValue);
    setIsOpen(false);
  };

  // Extract SelectTrigger, SelectContent, and SelectItems from children
  let trigger: React.ReactElement | null = null;
  let content: React.ReactElement | null = null;
  const items: React.ReactElement[] = [];

  React.Children.forEach(children, (child) => {
    if (React.isValidElement(child)) {
      if (child.type === SelectTrigger) {
        trigger = child;
      } else if (child.type === SelectContent) {
        content = child;
        // Extract SelectItems from SelectContent
        React.Children.forEach(child.props.children, (item) => {
          if (React.isValidElement(item) && item.type === SelectItem) {
            items.push(item);
          }
        });
      }
    }
  });

  // Find the selected item's display text
  const selectedItem = items.find(item => item.props.value === selectedValue);
  const displayText = selectedItem ? (selectedItem.props.children as string) : selectedValue || '';

  return (
    <div ref={selectRef} className={cn('relative', className)}>
      {trigger && React.cloneElement(trigger, {
        onClick: (e: React.MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
          if (!disabled) {
            setIsOpen(!isOpen);
          }
        },
        disabled,
        children: React.Children.map(trigger.props.children, (child) => {
          if (React.isValidElement(child) && child.type === SelectValue) {
            return React.cloneElement(child, {
              value: displayText,
            });
          }
          return child;
        }),
      })}
      
      {isOpen && (
        <SelectContent>
          {items.map((item, index) => {
            return React.cloneElement(item, {
              key: item.props.value || index,
              onSelect: (e?: React.MouseEvent) => {
                if (e) {
                  e.preventDefault();
                  e.stopPropagation();
                }
                handleSelect(item.props.value);
              },
              isSelected: item.props.value === selectedValue,
            });
          })}
        </SelectContent>
      )}
    </div>
  );
}

interface SelectTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export function SelectTrigger({ className, children, type = 'button', ...props }: SelectTriggerProps) {
  return (
    <button
      type={type}
      className={cn(
        'flex h-10 w-full items-center justify-between rounded-md border border-input px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 bg-white',  
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

interface SelectValueProps {
  value?: string;
  placeholder?: string;
}

export function SelectValue({ value, placeholder = 'Select an option' }: SelectValueProps) {
  return (
    <span className={cn('block truncate', !value && 'text-muted-foreground')}>
      {value || placeholder}
    </span>
  );
}

interface SelectContentProps {
  children: React.ReactNode;
}

export function SelectContent({ children }: SelectContentProps) {
  return (
    <div className="absolute top-full left-0 right-0 z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border bg-white shadow-lg">
      <div className="p-1">
        {children}
      </div>
    </div>
  );
}

interface SelectItemProps {
  value: string;
  children: React.ReactNode;
  onSelect?: () => void;
  isSelected?: boolean;
}

export function SelectItem({ 
  value, 
  children, 
  onSelect, 
  isSelected = false 
}: SelectItemProps) {
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onSelect?.(e);
  };

  return (
    <div
      className={cn(
        'relative flex w-full cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground',
        isSelected && 'bg-accent text-accent-foreground'
      )}
      onClick={handleClick}
      role="option"
      aria-selected={isSelected}
    >
      {children}
    </div>
  );
} 