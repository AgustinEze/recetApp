import { FC } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/atoms/Card';
import type { Recipe } from 'helper';

export interface RecipeCardProps {
  recipe: Recipe;
}

export const RecipeCard: FC<RecipeCardProps> = ({ recipe }) => {
  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{recipe.title}</CardTitle>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <ClockIcon />
            {recipe.estimatedTime} minutos
          </span>
          {recipe.difficulty && (
            <span className="capitalize px-2 py-1 bg-primary-50 text-primary-700 rounded-md text-xs font-medium">
              {recipe.difficulty}
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h4 className="font-semibold mb-3 text-lg">Ingredientes</h4>
          <ul className="space-y-2">
            {recipe.ingredients.map((ingredient, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="text-primary-500 mt-1.5">•</span>
                <span className="flex-1">{ingredient}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-lg">Preparación</h4>
          <p className="whitespace-pre-line leading-relaxed text-muted-foreground">
            {recipe.instructions}
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

const ClockIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);
