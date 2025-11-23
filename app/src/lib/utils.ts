import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility para combinar clases de Tailwind CSS
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Selecciona un elemento aleatorio de un array
 */
export function getRandomItem<T>(array: T[]): T {
  const randomIndex = Math.floor(Math.random() * array.length);
  return array[randomIndex];
}

/**
 * Selecciona un elemento aleatorio diferente al actual
 */
export function getRandomItemExcept<T>(array: T[], except: T): T {
  if (array.length <= 1) return array[0];

  let newItem: T;
  do {
    newItem = getRandomItem(array);
  } while (newItem === except && array.length > 1);

  return newItem;
}
