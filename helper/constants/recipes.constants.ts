import type { Recipe } from '../types';

/**
 * Array de 10 recetas básicas para el MVP
 * Almacenadas localmente en la app, sin necesidad de backend
 */
export const INITIAL_RECIPES: Recipe[] = [
  {
    id: 1,
    title: 'Pasta con Salsa de Tomate',
    estimatedTime: 15,
    category: 'pasta',
    difficulty: 'facil',
    ingredients: [
      '200g de pasta (fideos, mostacholes o spaguetti)',
      '1 lata de tomates triturados (400g)',
      '2 dientes de ajo',
      'Aceite de oliva',
      'Sal y pimienta',
      'Albahaca fresca (opcional)',
      'Queso rallado (opcional)'
    ],
    instructions: `1. Poner a hervir agua con sal en una olla grande.
2. Mientras tanto, picar el ajo finamente.
3. En una sartén, calentar aceite de oliva y dorar el ajo.
4. Agregar los tomates triturados, sal y pimienta. Cocinar 10 minutos a fuego medio.
5. Cocinar la pasta según las instrucciones del paquete.
6. Escurrir la pasta y mezclar con la salsa.
7. Servir con albahaca fresca y queso rallado.`
  },
  {
    id: 2,
    title: 'Ensalada César Simple',
    estimatedTime: 10,
    category: 'ensalada',
    difficulty: 'facil',
    ingredients: [
      '1 lechuga romana',
      '2 tazas de crutones',
      '1/2 taza de queso parmesano rallado',
      '1/2 taza de aderezo César (comprado o casero)',
      '1 pechuga de pollo cocida (opcional)',
      'Jugo de 1/2 limón'
    ],
    instructions: `1. Lavar y cortar la lechuga en trozos medianos.
2. Si usas pollo, córtalo en tiras o cubos.
3. En un bowl grande, mezclar la lechuga con el aderezo César.
4. Agregar los crutones y mezclar suavemente.
5. Espolvorear el queso parmesano.
6. Agregar jugo de limón al gusto.
7. Servir inmediatamente para que los crutones queden crujientes.`
  },
  {
    id: 3,
    title: 'Tortilla de Papas',
    estimatedTime: 25,
    category: 'rapida',
    difficulty: 'media',
    ingredients: [
      '3 papas medianas',
      '4 huevos',
      '1 cebolla mediana',
      'Aceite de oliva',
      'Sal'
    ],
    instructions: `1. Pelar y cortar las papas en rodajas finas.
2. Cortar la cebolla en juliana.
3. Freír las papas y la cebolla en aceite caliente hasta que estén tiernas (15 min).
4. Escurrir el exceso de aceite.
5. Batir los huevos con sal en un bowl grande.
6. Mezclar las papas y cebolla con los huevos batidos.
7. En una sartén con un poco de aceite, verter la mezcla.
8. Cocinar a fuego medio 5 minutos, dar vuelta y cocinar 5 minutos más.
9. Servir caliente o a temperatura ambiente.`
  },
  {
    id: 4,
    title: 'Arroz Frito con Vegetales',
    estimatedTime: 20,
    category: 'vegetariana',
    difficulty: 'facil',
    ingredients: [
      '2 tazas de arroz cocido (del día anterior es mejor)',
      '1 zanahoria',
      '1/2 taza de arvejas',
      '2 huevos',
      '3 cucharadas de salsa de soja',
      '1 cucharada de aceite de sésamo',
      'Cebolla de verdeo',
      'Aceite vegetal'
    ],
    instructions: `1. Cortar la zanahoria en cubitos pequeños.
2. En un wok o sartén grande, calentar aceite a fuego alto.
3. Batir los huevos y hacer un revuelto. Reservar.
4. En la misma sartén, saltear la zanahoria y arvejas 3 minutos.
5. Agregar el arroz y separar los granos con la espátula.
6. Añadir la salsa de soja y el aceite de sésamo.
7. Incorporar el huevo revuelto.
8. Decorar con cebolla de verdeo picada.
9. Servir caliente.`
  },
  {
    id: 5,
    title: 'Pollo al Limón',
    estimatedTime: 30,
    category: 'con-carne',
    difficulty: 'facil',
    ingredients: [
      '2 pechugas de pollo',
      'Jugo de 2 limones',
      '3 dientes de ajo',
      '1 cucharada de manteca',
      'Aceite de oliva',
      'Sal y pimienta',
      'Perejil fresco'
    ],
    instructions: `1. Cortar las pechugas de pollo en filetes finos.
2. Salpimentar el pollo de ambos lados.
3. En una sartén, calentar aceite y manteca.
4. Dorar el pollo 3-4 minutos de cada lado. Retirar.
5. En la misma sartén, dorar el ajo picado.
6. Agregar el jugo de limón y dejar reducir 2 minutos.
7. Volver el pollo a la sartén y bañar con la salsa.
8. Cocinar 2 minutos más.
9. Servir con perejil fresco picado.`
  },
  {
    id: 6,
    title: 'Tostadas con Palta y Huevo',
    estimatedTime: 10,
    category: 'rapida',
    difficulty: 'facil',
    ingredients: [
      '2 rebanadas de pan integral',
      '1 palta madura',
      '2 huevos',
      'Jugo de limón',
      'Sal y pimienta',
      'Aceite de oliva',
      'Chile en hojuelas (opcional)'
    ],
    instructions: `1. Tostar el pan hasta que esté dorado.
2. Machacar la palta con un tenedor, agregar jugo de limón, sal y pimienta.
3. Cocinar los huevos como más te gusten (fritos, pochados o revueltos).
4. Untar la palta sobre el pan tostado.
5. Colocar los huevos encima.
6. Rociar con aceite de oliva.
7. Agregar chile en hojuelas si quieres un toque picante.
8. Servir inmediatamente.`
  },
  {
    id: 7,
    title: 'Sopa de Fideos Rápida',
    estimatedTime: 15,
    category: 'rapida',
    difficulty: 'facil',
    ingredients: [
      '1 litro de caldo de pollo o verduras',
      '100g de fideos finos',
      '1 zanahoria',
      '1 tallo de apio',
      '1 cebolla pequeña',
      'Sal y pimienta',
      'Perejil fresco'
    ],
    instructions: `1. Picar la zanahoria, el apio y la cebolla en trozos pequeños.
2. En una olla, calentar un poco de aceite y saltear las verduras 3 minutos.
3. Agregar el caldo y llevar a ebullición.
4. Añadir los fideos y cocinar según instrucciones del paquete (5-7 min).
5. Probar y ajustar sal y pimienta.
6. Servir caliente con perejil fresco picado.
7. Opcional: agregar pollo desmenuzado o un huevo pochado.`
  },
  {
    id: 8,
    title: 'Quesadillas de Queso',
    estimatedTime: 10,
    category: 'rapida',
    difficulty: 'facil',
    ingredients: [
      '4 tortillas de harina',
      '200g de queso rallado (mozzarella o cheddar)',
      '1 tomate',
      '1/4 de cebolla',
      'Aceite o manteca',
      'Salsa picante (opcional)',
      'Crema agria (opcional)'
    ],
    instructions: `1. Picar el tomate y la cebolla en cubitos pequeños.
2. Calentar una sartén a fuego medio.
3. Colocar una tortilla y espolvorear queso sobre la mitad.
4. Agregar tomate y cebolla sobre el queso.
5. Doblar la tortilla por la mitad.
6. Cocinar 2-3 minutos de cada lado hasta que el queso se derrita.
7. Repetir con las demás tortillas.
8. Cortar en triángulos y servir con salsa picante o crema agria.`
  },
  {
    id: 9,
    title: 'Wok de Vegetales',
    estimatedTime: 15,
    category: 'vegetariana',
    difficulty: 'facil',
    ingredients: [
      '1 pimiento rojo',
      '1 pimiento verde',
      '1 cebolla',
      '1 zanahoria',
      '100g de brócoli',
      '2 cucharadas de salsa de soja',
      '1 cucharadita de jengibre rallado',
      '1 diente de ajo',
      'Aceite de sésamo'
    ],
    instructions: `1. Cortar todos los vegetales en trozos medianos.
2. Calentar el wok o sartén grande a fuego alto con aceite.
3. Agregar el ajo y jengibre, saltear 30 segundos.
4. Añadir la zanahoria y el brócoli, saltear 3 minutos.
5. Incorporar los pimientos y la cebolla, saltear 3 minutos más.
6. Agregar la salsa de soja y un chorrito de aceite de sésamo.
7. Mezclar bien y cocinar 2 minutos más.
8. Servir caliente, ideal con arroz.`
  },
  {
    id: 10,
    title: 'Omelette de Jamón y Queso',
    estimatedTime: 10,
    category: 'rapida',
    difficulty: 'facil',
    ingredients: [
      '3 huevos',
      '2 fetas de jamón cocido',
      '50g de queso rallado',
      '1 cucharada de manteca',
      'Sal y pimienta',
      'Cebollín o perejil fresco (opcional)'
    ],
    instructions: `1. Batir los huevos en un bowl con sal y pimienta.
2. Picar el jamón en trozos pequeños.
3. Calentar una sartén antiadherente con la manteca a fuego medio.
4. Verter los huevos batidos y dejar cocinar sin revolver 1 minuto.
5. Cuando comience a cuajar, colocar el jamón y el queso sobre una mitad.
6. Doblar el omelette por la mitad con una espátula.
7. Cocinar 1-2 minutos más hasta que el queso se derrita.
8. Servir caliente, decorado con cebollín o perejil.`
  }
];

/**
 * Constantes generales de la aplicación
 */
export const APP_CONSTANTS = {
  MIN_RECIPES: 10,
  DEFAULT_ESTIMATED_TIME: 20,
  APP_NAME: 'RecetApp',
  APP_TAGLINE: '¿Qué como hoy?'
} as const;
