'use client';

import { useRecipes } from '@/hooks/useRecipes';
import { Button } from '@/components/atoms/Button';
import { RecipeCard } from '@/components/molecules/RecipeCard';
import { EmptyState } from '@/components/molecules/EmptyState';
import { APP_CONSTANTS } from 'helper';

export default function Home() {
  const { currentRecipe, getRandomRecipe, getAnotherRecipe } = useRecipes();

  return (
    <main className="min-h-screen bg-gradient-to-b from-primary-50 to-white">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-3">
            <ChefHatLogo />
            <div>
              <h1 className="text-2xl font-bold text-primary-900">{APP_CONSTANTS.APP_NAME}</h1>
              <p className="text-sm text-muted-foreground">{APP_CONSTANTS.APP_TAGLINE}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">

          {/* Empty State or Recipe Card */}
          {currentRecipe ? (
            <>
              <RecipeCard recipe={currentRecipe} />

              {/* Action Buttons */}
              <div className="flex justify-center gap-4">
                <Button onClick={getAnotherRecipe} variant="outline" size="lg" className="flex-1 max-w-md">
                  Quiero otra cosa
                </Button>
              </div>
            </>
          ) : (
            <EmptyState />
          )}

          {/* Call to Action Button */}
          {!currentRecipe && (
            <div className="flex justify-center py-4">
              <Button onClick={getRandomRecipe} size="lg" className="w-full max-w-md text-xl py-6">
                {APP_CONSTANTS.APP_TAGLINE}
              </Button>
            </div>
          )}
          {/* Ad Space Placeholder */}
          <div className="mt-8">
            <AdPlaceholder />
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-16 pb-8 text-center text-sm text-muted-foreground">
        <p>RecetApp v1.0 - MVP Free</p>
      </footer>
    </main>
  );
}

const ChefHatLogo = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="32"
    height="32"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="text-primary-500"
  >
    <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z" />
    <line x1="6" x2="18" y1="17" y2="17" />
  </svg>
);

const AdPlaceholder = () => (
  <div className="max-w-2xl mx-auto">
    <div className="bg-gradient-to-r from-gray-100 to-gray-200 rounded-lg p-6 text-center border-2 border-dashed border-gray-300">
      <p className="text-sm text-gray-500 font-medium">Espacio reservado para publicidad</p>
      <p className="text-xs text-gray-400 mt-1">Banner 728x90 o adaptativo</p>
    </div>
  </div>
);
