# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Structure

This is a monorepo architecture with the following workspaces:
- `api/` - Express.js **monolithic backend** with TypeScript
- `web/` - Next.js frontend with React, TypeScript, and Tailwind CSS
- `helper/` - Shared utility functions and types across workspaces

**Note**: This structure is a general guide and should be adapted to your specific project needs.

### Path Aliases
All workspaces use `@` path aliases for cleaner imports:
- **Within workspace**: `@/components/Button` → references files within the same workspace
- **Cross-workspace**: `@helper/types/user` → references files from the helper workspace
- **Example**: 
  ```typescript
  // In web workspace
  import { Button } from '@/components/atoms/Button'
  import { UserType } from '@helper/types/user'
  
  // In api workspace
  import { validateUser } from '@helper/validators/user'
  import { UserRepository } from '@/modules/user/repository'
  ```

## Common Development Commands

### Root Level Commands
- `pnpm install` - Install all workspace dependencies
- `pnpm run api-install` - Install API workspace dependencies only
- `pnpm run web-install` - Install web workspace dependencies only
- `pnpm run api` - Run API development server
- `pnpm run web` - Run web development server
- `pnpm run lint` - Run ESLint on all workspaces
- `pnpm run format` - Run Prettier on all workspaces
- `pnpm run build` - Build all workspaces
- `pnpm run test` - Run tests on all workspaces
- `pnpm run test:api` - Run API tests only

### API Workspace (api/)
- `pnpm run dev` - Start development server with ts-node-dev (runs on port 3000, fast reload)
- `pnpm run build` - Compile TypeScript to JavaScript
- `pnpm run start` - Start production server (requires build first)
- `pnpm run lint` - Run ESLint on API source files
- `pnpm run format` - Format API source files with Prettier
- `pnpm run test` - Run test suite
- `pnpm run test:watch` - Run tests in watch mode
- `pnpm run test:coverage` - Run tests with coverage report
- `pnpm run release` - Run semantic-release for automated versioning

### Web Workspace (web/)
- `pnpm run dev` - Start Next.js development server (proxies /api to localhost:3000)
- `pnpm run build` - Build for production
- `pnpm run start` - Start production server
- `pnpm run lint` - Run ESLint on web source files
- `pnpm run lint:fix` - Run ESLint with auto-fix
- `pnpm run format` - Format all files with Prettier

## Architecture Overview

### Backend API (api/) - Monolithic Architecture

- **Framework**: Express.js with TypeScript
- **Architecture**: Monolithic backend with modular feature-based structure
- **Database**: 
  - **ORM**: Sequelize for database operations
  - **Database**: PostgreSQL (local or deployed)
  - **Connection Management**: Modular connection architecture following SOLID principles
    - Supports multiple database connections
    - Connection factory pattern for flexibility
    - Configuration-based connection selection
    - Located in `src/database/config/` and `src/database/connections/`
  - **Models**: Sequelize models in `src/database/models/`
  - **Migrations**: Sequelize migrations in `src/database/migrations/`
  - **Seeders**: Database seeders in `src/database/seeders/` (optional)
- **Authentication**: 
  - JWT-based authentication with session management
  - Tokens stored in HTTP-only cookies
  - Session duration configured in `@helper/config/session.config.ts`
  - Middleware: `middlewares/auth.middleware.ts`
  - Role-based access control (RBAC) middleware: `middlewares/role.middleware.ts`
- **Module Structure**: Feature-based modules (e.g., auth, user, product, order, etc.) each with:
  - `route/` - Express route definitions and endpoint configuration
  - `domain/` - Business logic layer (core business rules, validations, orchestration)
  - `persistency/` - Database access layer (ORM operations, queries, data persistence)
  - `service/` - External services and utilities (health checks, status, integrations, helpers that don't fit the main data flow)
  - **Note**: Each module is self-contained with clear separation of concerns
- **Module Architecture Flow**:
  ```
  Request → Route → Domain → Persistency → Database
                  ↓
                Service (auxiliary operations)
  ```
- **Entry point**: `src/index.ts` sets up Express server with CORS, routing, and middleware
- **Routing**: 
  - `/api` - Public routes (no auth required)
  - `/api/private` - Protected routes (requires authentication via `auth.middleware.ts`)
  - Role-based routes use `role.middleware.ts` for specific user roles
- **API Documentation**: 
  - Swagger UI available at `/docs` (local environment only)
  - Middleware blocks `/docs` in production environment
  - Documentation defined in `swagger.config.ts`
- **Response Handling**: 
  - Standardized response format across all endpoints
  - Centralized error handling with consistent error codes
  - Error codes defined as enums in `@helper/constants/error-codes.ts`
  - Error messages centralized in `@helper/constants/error-messages.ts`
  - Response structure:
    ```typescript
    {
      success: boolean,
      data?: any,
      error?: {
        code: ErrorCode,        // Enum value
        message: string,        // From ERROR_MESSAGES object
        details?: any          // Optional additional context
      }
    }
    ```
  - Example error handling:
    ```typescript
    // @helper/constants/error-codes.ts
    export enum ErrorCode {
      VALIDATION_ERROR = 'VALIDATION_ERROR',
      NOT_FOUND = 'NOT_FOUND',
      UNAUTHORIZED = 'UNAUTHORIZED',
      FORBIDDEN = 'FORBIDDEN',
      INTERNAL_ERROR = 'INTERNAL_ERROR',
      DUPLICATE_ENTRY = 'DUPLICATE_ENTRY',
      RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED'
    }
    
    // @helper/constants/error-messages.ts
    export const ERROR_MESSAGES = {
      [ErrorCode.VALIDATION_ERROR]: 'The provided data is invalid',
      [ErrorCode.NOT_FOUND]: 'The requested resource was not found',
      [ErrorCode.UNAUTHORIZED]: 'Authentication is required',
      [ErrorCode.FORBIDDEN]: 'You do not have permission to access this resource',
      [ErrorCode.INTERNAL_ERROR]: 'An internal server error occurred',
      [ErrorCode.DUPLICATE_ENTRY]: 'This entry already exists',
      [ErrorCode.RATE_LIMIT_EXCEEDED]: 'Too many requests, please try again later'
    } as const;
    ```
- **Pagination**: 
  - All list endpoints support pagination by default
  - Query parameters: `page`, `limit`, `offset`
  - Can be made optional per endpoint
  - Response includes metadata: `total`, `page`, `limit`, `hasMore`
- **Logging**: Centralized logger for request/response tracking and error monitoring
- **Environment Variables**: Managed via `dotenv` with `.env` files
  - Centralized configuration in `src/config/envs.ts`
  - Type-safe environment variables with validation
  - Default values and environment-based logic
  - Example structure:
    ```typescript
    // src/config/envs.ts
    import dotenv from 'dotenv';
    
    dotenv.config();
    
    const getEnv = (key: string, defaultValue?: string): string => {
      const value = process.env[key];
      if (!value && !defaultValue) {
        throw new Error(`Environment variable ${key} is required`);
      }
      return value || defaultValue!;
    };
    
    const getNumericEnv = (key: string, defaultValue: number): number => {
      const value = process.env[key];
      return value ? parseInt(value, 10) : defaultValue;
    };
    
    const getBooleanEnv = (key: string, defaultValue: boolean): boolean => {
      const value = process.env[key];
      if (!value) return defaultValue;
      return value.toLowerCase() === 'true';
    };
    
    export const envs = {
      // Environment
      NODE_ENV: getEnv('NODE_ENV', 'development'),
      IS_PRODUCTION: process.env.NODE_ENV === 'production',
      IS_DEVELOPMENT: process.env.NODE_ENV === 'development',
      IS_TEST: process.env.NODE_ENV === 'test',
      
      // API
      PORT: getNumericEnv('API_PORT', 3000),
      API_URL: getEnv('API_URL', 'http://localhost:3000'),
      
      // Database - Environment-based selection
      DB: {
        HOST: getEnv('DB_HOST', 'localhost'),
        PORT: getNumericEnv('DB_PORT', 5432),
        NAME: getEnv(
          'DB_NAME',
          process.env.NODE_ENV === 'test' ? 'app_test' : 'app_dev'
        ),
        USERNAME: getEnv('DB_USERNAME', 'postgres'),
        PASSWORD: getEnv('DB_PASSWORD', 'postgres'),
        SSL: getBooleanEnv('DB_SSL', false),
        // Alternative: Use DATABASE_URL if provided
        URL: process.env.DATABASE_URL
      },
      
      // Authentication
      JWT: {
        SECRET: getEnv('JWT_SECRET'),
        EXPIRES_IN: getEnv('JWT_EXPIRES_IN', '1h')
      },
      
      // Session
      SESSION: {
        DURATION: getNumericEnv('SESSION_DURATION', 10800000), // 3 hours
        SECRET: getEnv('SESSION_SECRET', 'default-session-secret')
      },
      
      // Logging
      LOG_LEVEL: getEnv('LOG_LEVEL', 'info')
    } as const;
    
    // Validate critical environment variables on startup
    export const validateEnvs = () => {
      const required = ['JWT_SECRET', 'DB_PASSWORD'];
      const missing = required.filter(key => !process.env[key]);
      
      if (missing.length > 0) {
        throw new Error(
          `Missing required environment variables: ${missing.join(', ')}`
        );
      }
    };
    ```
- **Date Handling**: `dayjs` for all date manipulation and formatting

### Module Architecture Details

Each module follows a clear layered architecture with specific responsibilities and **Dependency Injection** pattern:

#### Directory Structure
```
api/src/modules/
├── user/
│   ├── route/
│   │   └── user.route.ts          # HTTP routes and middleware
│   ├── domain/
│   │   ├── user.domain.interface.ts   # Domain interface (abstraction)
│   │   ├── user.domain.ts             # Business logic implementation
│   │   └── user.validator.ts          # Domain-level validations
│   ├── persistency/
│   │   ├── user.persistency.interface.ts  # Persistency interface
│   │   ├── user.persistency.ts            # Database operations
│   │   └── user.query.ts                  # Complex queries (optional)
│   └── service/
│       ├── user-status.service.ts # Status checks, health
│       └── user-helper.service.ts # Auxiliary utilities
├── auth/
│   ├── route/
│   ├── domain/
│   ├── persistency/
│   └── service/
└── ...
```

#### SOLID Principles Implementation

**Single Responsibility Principle (SRP)**
- Each class has one reason to change
- Route handles HTTP, Domain handles business logic, Persistency handles data

**Open/Closed Principle (OCP)**
- Classes are open for extension, closed for modification
- Use interfaces to allow new implementations without changing existing code

**Liskov Substitution Principle (LSP)**
- Implementations can be substituted for their interfaces
- Any `IUserDomain` implementation works wherever `IUserDomain` is expected

**Interface Segregation Principle (ISP)**
- Interfaces are focused and specific
- No client depends on methods it doesn't use

**Dependency Inversion Principle (DIP)**
- High-level modules don't depend on low-level modules
- Both depend on abstractions (interfaces)
- Route depends on `IUserDomain`, not `UserDomain`
- Domain depends on `IUserPersistency`, not `UserPersistency`

#### Layer Responsibilities

**1. Route Layer** (`route/`)
- Define HTTP endpoints
- Handle request/response
- Apply middleware (auth, validation)
- Extract request data
- **Depends on Domain Interface** (`IUserDomain`)
- Return standardized responses

**2. Domain Layer** (`domain/`)
- **Define interface** (`IDomain`) - Abstraction
- **Implement business logic** - Concrete implementation
- Business rule validation
- Orchestrate multiple persistency calls
- Transaction management
- Data transformation
- Calculate derived values
- Enforce business constraints
- **Depends on Persistency Interface** (`IPersistency`)
- **This is where the "what" happens**

**3. Persistency Layer** (`persistency/`)
- **Define interface** (`IPersistency`) - Abstraction
- **Implement database operations** - Concrete implementation
- CRUD operations via Sequelize
- Query building and optimization
- Data mapping (DB ↔ Domain)
- **RPC (Remote Procedure Calls)**: For complex database operations
  - Can include business logic when dealing with very complex tasks
  - Optimizes performance and reduces RAM usage
  - Useful for heavy computations that should run on database server
  - Example: Complex aggregations, bulk operations, stored procedures
- **This is where the "how" of data storage happens**
- **Note**: While generally avoiding business logic, RPC calls may contain logic for optimization purposes

**4. Service Layer** (`service/`)
- **Auxiliary operations outside main flow**
- Module status checks
- Health monitoring
- External integrations
- Utility functions
- Statistics and metrics
- Caching operations
- Background tasks helpers
- **Things that support the module but aren't part of core data flow**

#### Dependency Injection Pattern

**Constructor Injection** is used throughout the backend:

```typescript
// Each layer receives its dependencies through the constructor
// Dependencies are defined as interfaces (abstractions)

// Route receives Domain interface
class UserRoute {
  constructor(private userDomain: IUserDomain) {}
}

// Domain receives Persistency interface
class UserDomain implements IUserDomain {
  constructor(private userPersistency: IUserPersistency) {}
}

// Persistency implements its interface
class UserPersistency implements IUserPersistency {
  // Implementation
}
```

**Benefits**:
- ✅ **Testability**: Easy to mock dependencies with test implementations
- ✅ **Flexibility**: Swap implementations without changing dependent code
- ✅ **Maintainability**: Clear dependencies and contracts
- ✅ **SOLID Compliance**: Follows all SOLID principles
- ✅ **Decoupling**: Layers don't know about concrete implementations

## Core Services

### Dependency Injection Container

**Location**: `src/core/di-container.ts`

The DI Container manages all service instantiation and dependency resolution centrally.

```typescript
// src/core/di-container.ts
type Factory<T> = () => T;
type AsyncFactory<T> = () => Promise<T>;

class DIContainer {
  private services = new Map<string, Factory<any> | AsyncFactory<any>>();
  private singletons = new Map<string, any>();

  /**
   * Register a service factory
   */
  register<T>(name: string, factory: Factory<T>, singleton: boolean = false): void {
    this.services.set(name, factory);
    if (singleton) {
      this.singletons.set(name, undefined); // Mark as singleton
    }
  }

  /**
   * Register an async service factory
   */
  registerAsync<T>(name: string, factory: AsyncFactory<T>, singleton: boolean = false): void {
    this.services.set(name, factory);
    if (singleton) {
      this.singletons.set(name, undefined); // Mark as singleton
    }
  }

  /**
   * Resolve a service
   */
  resolve<T>(name: string): T {
    // Check if singleton already instantiated
    if (this.singletons.has(name)) {
      const instance = this.singletons.get(name);
      if (instance !== undefined) {
        return instance;
      }
    }

    const factory = this.services.get(name);
    if (!factory) {
      throw new Error(`Service "${name}" not registered in DI Container`);
    }

    const instance = factory();
    
    // Store singleton instance
    if (this.singletons.has(name)) {
      this.singletons.set(name, instance);
    }

    return instance as T;
  }

  /**
   * Resolve an async service
   */
  async resolveAsync<T>(name: string): Promise<T> {
    // Check if singleton already instantiated
    if (this.singletons.has(name)) {
      const instance = this.singletons.get(name);
      if (instance !== undefined) {
        return instance;
      }
    }

    const factory = this.services.get(name);
    if (!factory) {
      throw new Error(`Service "${name}" not registered in DI Container`);
    }

    const instance = await factory();
    
    // Store singleton instance
    if (this.singletons.has(name)) {
      this.singletons.set(name, instance);
    }

    return instance as T;
  }

  /**
   * Clear all registrations (useful for testing)
   */
  clear(): void {
    this.services.clear();
    this.singletons.clear();
  }
}

export const container = new DIContainer();
```

**Service Registration** (`src/core/register-services.ts`):
```typescript
import { container } from './di-container';
import { UserPersistency } from '@/modules/user/persistency/user.persistency';
import { UserDomain } from '@/modules/user/domain/user.domain';
import { AuthPersistency } from '@/modules/auth/persistency/auth.persistency';
import { AuthDomain } from '@/modules/auth/domain/auth.domain';
import { IUserPersistency } from '@/modules/user/persistency/user.persistency.interface';
import { IUserDomain } from '@/modules/user/domain/user.domain.interface';
import { IAuthPersistency } from '@/modules/auth/persistency/auth.persistency.interface';
import { IAuthDomain } from '@/modules/auth/domain/auth.domain.interface';

export const registerServices = () => {
  // Register Persistencies
  container.register<IUserPersistency>(
    'IUserPersistency',
    () => new UserPersistency(),
    true // Singleton
  );

  container.register<IAuthPersistency>(
    'IAuthPersistency',
    () => new AuthPersistency(),
    true
  );

  // Register Domains with injected dependencies
  container.register<IUserDomain>(
    'IUserDomain',
    () => {
      const persistency = container.resolve<IUserPersistency>('IUserPersistency');
      return new UserDomain(persistency);
    },
    true
  );

  container.register<IAuthDomain>(
    'IAuthDomain',
    () => {
      const persistency = container.resolve<IAuthPersistency>('IAuthPersistency');
      return new AuthDomain(persistency);
    },
    true
  );
};
```

**Usage in Routes**:
```typescript
// user.route.ts
import { container } from '@/core/di-container';
import { IUserDomain } from '../domain/user.domain.interface';

const router = Router();

// Resolve from container
const userDomain = container.resolve<IUserDomain>('IUserDomain');

router.post('/register', async (req, res, next) => {
  try {
    const user = await userDomain.registerUser(req.body);
    res.status(201).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
});
```

**Initialization** (`src/index.ts`):
```typescript
import { registerServices } from './core/register-services';

// Register all services before starting server
registerServices();

// Start server
app.listen(envs.PORT, () => {
  logger.info(`Server running on port ${envs.PORT}`);
});
```

### Custom Error Classes

**Location**: `@helper/errors/`

```typescript
// @helper/errors/app-error.ts
import { ErrorCode } from '@helper/constants/error-codes';
import { ERROR_MESSAGES } from '@helper/constants/error-messages';

export abstract class AppError extends Error {
  public readonly isOperational: boolean = true;

  constructor(
    public readonly code: ErrorCode,
    public readonly statusCode: number,
    public readonly details?: any
  ) {
    super(ERROR_MESSAGES[code]);
    this.name = this.constructor.name;
    Object.setPrototypeOf(this, AppError.prototype);
    Error.captureStackTrace(this, this.constructor);
  }
}

// @helper/errors/http-errors.ts
export class ValidationError extends AppError {
  constructor(details?: any) {
    super(ErrorCode.VALIDATION_ERROR, 400, details);
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, id?: string) {
    super(ErrorCode.NOT_FOUND, 404, { resource, id });
  }
}

export class UnauthorizedError extends AppError {
  constructor(details?: string) {
    super(ErrorCode.UNAUTHORIZED, 401, details);
  }
}

export class ForbiddenError extends AppError {
  constructor(details?: string) {
    super(ErrorCode.FORBIDDEN, 403, details);
  }
}

export class ConflictError extends AppError {
  constructor(details?: string) {
    super(ErrorCode.DUPLICATE_ENTRY, 409, details);
  }
}

export class InternalServerError extends AppError {
  constructor(details?: any) {
    super(ErrorCode.INTERNAL_ERROR, 500, details);
  }
}
```

**Error Handler Middleware** (`middlewares/error-handler.middleware.ts`):
```typescript
import { Request, Response, NextFunction } from 'express';
import { AppError } from '@helper/errors/app-error';
import { ErrorCode, ERROR_MESSAGES } from '@helper/constants';
import { logger } from '@/config/logger';
import { envs } from '@/config/envs';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Log error with context
  logger.error('Error occurred', {
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    userId: req.user?.id
  });

  // Handle known errors
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        details: envs.IS_DEVELOPMENT ? err.details : undefined,
        stack: envs.IS_DEVELOPMENT ? err.stack : undefined
      }
    });
  }

  // Handle unexpected errors
  return res.status(500).json({
    success: false,
    error: {
      code: ErrorCode.INTERNAL_ERROR,
      message: ERROR_MESSAGES[ErrorCode.INTERNAL_ERROR],
      stack: envs.IS_DEVELOPMENT ? err.stack : undefined
    }
  });
};
```

### DTOs (Data Transfer Objects)

**Location**: `modules/{module}/dto/`

Each module has its DTOs with Zod validation schemas.

```typescript
// modules/user/dto/create-user.dto.ts
import { z } from 'zod';

export const CreateUserDtoSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  role: z.enum(['user', 'admin']).default('user')
});

export type CreateUserDto = z.infer<typeof CreateUserDtoSchema>;

// modules/user/dto/update-user.dto.ts
export const UpdateUserDtoSchema = z.object({
  name: z.string().min(2).optional(),
  avatar: z.string().url('Invalid avatar URL').optional(),
  bio: z.string().max(500, 'Bio must be less than 500 characters').optional()
});

export type UpdateUserDto = z.infer<typeof UpdateUserDtoSchema>;

// modules/user/dto/user-response.dto.ts
export interface UserResponseDto {
  id: string;
  email: string;
  name?: string;
  role: string;
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

**DTO Validation Middleware** (`middlewares/validate-dto.middleware.ts`):
```typescript
import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { ValidationError } from '@helper/errors/http-errors';

export const validateDto = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        next(new ValidationError(error.errors));
      } else {
        next(error);
      }
    }
  };
};

export const validateQuery = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.query = schema.parse(req.query);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        next(new ValidationError(error.errors));
      } else {
        next(error);
      }
    }
  };
};

export const validateParams = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.params = schema.parse(req.params);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        next(new ValidationError(error.errors));
      } else {
        next(error);
      }
    }
  };
};
```

**Usage in Routes**:
```typescript
import { validateDto } from '@/middlewares/validate-dto.middleware';
import { CreateUserDtoSchema, UpdateUserDtoSchema } from '../dto';

router.post('/register', 
  validateDto(CreateUserDtoSchema), 
  async (req, res, next) => {
    try {
      const userData: CreateUserDto = req.body; // Type-safe!
      const user = await userDomain.registerUser(userData);
      res.status(201).json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  }
);

router.put('/:id',
  authMiddleware,
  validateDto(UpdateUserDtoSchema),
  async (req, res, next) => {
    try {
      const updateData: UpdateUserDto = req.body; // Type-safe!
      const user = await userDomain.updateUserProfile(req.params.id, updateData);
      res.json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  }
);
```

### API Response Types

**Location**: `@helper/types/api-response.ts`

```typescript
import { ErrorCode } from '@helper/constants/error-codes';

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: ErrorCode;
    message: string;
    details?: any;
    stack?: string;
  };
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  offset?: number;
}
```

**Response Helpers** (`@helper/utils/response.helper.ts`):
```typescript
import { Response } from 'express';
import { ApiSuccessResponse, PaginationMeta } from '@helper/types/api-response';

export const sendSuccess = <T>(
  res: Response,
  data: T,
  statusCode: number = 200,
  meta?: PaginationMeta
): Response => {
  const response: ApiSuccessResponse<T> = {
    success: true,
    data,
    ...(meta && { meta })
  };
  return res.status(statusCode).json(response);
};

export const sendCreated = <T>(res: Response, data: T): Response => {
  return sendSuccess(res, data, 201);
};

export const sendNoContent = (res: Response): Response => {
  return res.status(204).send();
};
```

**Usage**:
```typescript
import { sendSuccess, sendCreated } from '@helper/utils/response.helper';

router.post('/register', async (req, res, next) => {
  try {
    const user = await userDomain.registerUser(req.body);
    return sendCreated(res, user);
  } catch (error) {
    next(error);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const { rows, count } = await userDomain.listUsers(req.query);
    return sendSuccess(res, rows, 200, {
      total: count,
      page: req.query.page || 1,
      limit: req.query.limit || 10,
      hasMore: count > (req.query.page || 1) * (req.query.limit || 10)
    });
  } catch (error) {
    next(error);
  }
});
```

### Logger (Morgan + Winston)

**Location**: `src/config/logger.ts`

```typescript
import winston from 'winston';
import { envs } from './envs';
import path from 'path';

// Define log format
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json()
);

// Console format for development
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    let msg = `${timestamp} [${level}]: ${message}`;
    if (Object.keys(meta).length > 0) {
      msg += ` ${JSON.stringify(meta)}`;
    }
    return msg;
  })
);

// Create logger instance
export const logger = winston.createLogger({
  level: envs.LOG_LEVEL,
  format: logFormat,
  transports: [
    // Write all logs to combined.log
    new winston.transports.File({ 
      filename: path.join('logs', 'combined.log'),
      maxsize: 5242880, // 5MB
      maxFiles: 5
    }),
    // Write errors to error.log
    new winston.transports.File({ 
      filename: path.join('logs', 'error.log'), 
      level: 'error',
      maxsize: 5242880,
      maxFiles: 5
    })
  ]
});

// Console transport for development
if (!envs.IS_PRODUCTION) {
  logger.add(new winston.transports.Console({
    format: consoleFormat
  }));
}

// Create stream for Morgan
export const morganStream = {
  write: (message: string) => {
    logger.info(message.trim());
  }
};
```

**Morgan Middleware** (`middlewares/morgan.middleware.ts`):
```typescript
import morgan from 'morgan';
import { morganStream } from '@/config/logger';

// Define custom tokens
morgan.token('user-id', (req: any) => req.user?.id || 'anonymous');
morgan.token('request-id', (req: any) => req.requestId || 'no-id');

// Custom format
export const morganMiddleware = morgan(
  ':request-id :method :url :status :response-time ms - :user-id',
  { stream: morganStream }
);
```

**Usage**:
```typescript
// In index.ts
import { morganMiddleware } from './middlewares/morgan.middleware';
import { logger } from './config/logger';

app.use(morganMiddleware);

// In domain/service/anywhere
logger.info('User registered', { userId: user.id, email: user.email });
logger.error('Failed to process payment', { error, userId, amount });
logger.warn('High number of failed login attempts', { email, attempts });
logger.debug('Cache hit', { key, ttl });
```

### Request Context & Correlation IDs

**Location**: `middlewares/request-context.middleware.ts`

```typescript
import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { AsyncLocalStorage } from 'async_hooks';

export interface RequestContext {
  requestId: string;
  userId?: string;
  userRole?: string;
  startTime: number;
  path: string;
  method: string;
}

export const asyncLocalStorage = new AsyncLocalStorage<RequestContext>();

export const requestContextMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const requestId = (req.headers['x-request-id'] as string) || uuidv4();
  
  const context: RequestContext = {
    requestId,
    userId: req.user?.id,
    userRole: req.user?.role,
    startTime: Date.now(),
    path: req.path,
    method: req.method
  };

  // Add to response headers
  res.setHeader('X-Request-ID', requestId);
  
  // Store in async local storage
  asyncLocalStorage.run(context, () => {
    // Attach to request for easy access
    (req as any).requestId = requestId;
    next();
  });
};

// Helper to get current context
export const getRequestContext = (): RequestContext | undefined => {
  return asyncLocalStorage.getStore();
};

export const getRequestId = (): string => {
  return getRequestContext()?.requestId || 'no-context';
};
```

**Enhanced Logger with Context**:
```typescript
// config/logger.ts - add context to logs
const addContext = winston.format((info) => {
  const context = getRequestContext();
  if (context) {
    info.requestId = context.requestId;
    info.userId = context.userId;
    info.path = context.path;
    info.method = context.method;
  }
  return info;
});

export const logger = winston.createLogger({
  level: envs.LOG_LEVEL,
  format: winston.format.combine(
    addContext(),
    logFormat
  ),
  // ... transports
});
```

### Rate Limiting

**Location**: `middlewares/rate-limit.middleware.ts`

```typescript
import rateLimit from 'express-rate-limit';
import { ErrorCode, ERROR_MESSAGES } from '@helper/constants';

// General API rate limiter
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window per IP
  message: {
    success: false,
    error: {
      code: ErrorCode.RATE_LIMIT_EXCEEDED,
      message: 'Too many requests, please try again later.'
    }
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Stricter limiter for authentication endpoints
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // 5 attempts per 15 minutes
  skipSuccessfulRequests: true, // Don't count successful requests
  message: {
    success: false,
    error: {
      code: ErrorCode.RATE_LIMIT_EXCEEDED,
      message: 'Too many failed login attempts. Please try again later.'
    }
  }
});

// Even stricter for password reset
export const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // 3 attempts per hour
  message: {
    success: false,
    error: {
      code: ErrorCode.RATE_LIMIT_EXCEEDED,
      message: 'Too many password reset attempts. Please try again later.'
    }
  }
});

// For expensive operations
export const heavyOperationLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 requests per minute
  message: {
    success: false,
    error: {
      code: ErrorCode.RATE_LIMIT_EXCEEDED,
      message: 'Too many requests for this operation. Please slow down.'
    }
  }
});
```

**Usage**:
```typescript
// In index.ts
import { apiLimiter } from './middlewares/rate-limit.middleware';

app.use('/api', apiLimiter);

// In auth routes
import { authLimiter, passwordResetLimiter } from '@/middlewares/rate-limit.middleware';

router.post('/login', authLimiter, ...);
router.post('/forgot-password', passwordResetLimiter, ...);
```

### Health Check Endpoints

**Location**: `routes/health.route.ts`

**IMPORTANT**: Health checks should be **protected** to prevent information disclosure.

```typescript
import { Router } from 'express';
import { sequelize } from '@/database/connections';
import { envs } from '@/config/envs';
import { logger } from '@/config/logger';

const router = Router();

// Middleware to protect health endpoints in production
const healthCheckAuth = (req: Request, res: Response, next: NextFunction) => {
  if (envs.IS_PRODUCTION) {
    const token = req.headers['x-health-check-token'];
    
    if (!token || token !== envs.HEALTH_CHECK_TOKEN) {
      return res.status(403).json({
        success: false,
        error: {
          code: ErrorCode.FORBIDDEN,
          message: 'Unauthorized health check access'
        }
      });
    }
  }
  next();
};

// Main health endpoint - comprehensive check
router.get('/health', healthCheckAuth, async (req, res) => {
  const startTime = Date.now();
  
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: envs.NODE_ENV,
    checks: {
      database: { status: 'unknown', responseTime: 0 },
      memory: process.memoryUsage(),
      cpu: process.cpuUsage()
    },
    cache: {
      size: 0,
      itemCount: 0
    }
  };

  // Database health check
  try {
    const dbStartTime = Date.now();
    await sequelize.authenticate();
    health.checks.database = {
      status: 'healthy',
      responseTime: Date.now() - dbStartTime
    };
  } catch (error) {
    logger.error('Database health check failed', { error });
    health.checks.database = {
      status: 'unhealthy',
      responseTime: Date.now() - startTime
    };
    health.status = 'degraded';
  }

  // Cache health check
  try {
    const cacheStats = await cacheService.getStats();
    health.cache = cacheStats;
  } catch (error) {
    logger.error('Cache health check failed', { error });
  }

  const statusCode = health.status === 'ok' ? 200 : 503;
  res.status(statusCode).json(health);
});

// Kubernetes readiness probe - checks if app can handle traffic
router.get('/health/ready', healthCheckAuth, async (req, res) => {
  try {
    await sequelize.authenticate();
    res.status(200).json({ 
      status: 'ready',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    logger.error('Readiness check failed', { error });
    res.status(503).json({ 
      status: 'not ready',
      timestamp: new Date().toISOString()
    });
  }
});

// Kubernetes liveness probe - checks if app is alive
router.get('/health/live', healthCheckAuth, (req, res) => {
  res.status(200).json({ 
    status: 'alive',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

export default router;
```

**Environment Variables** (add to `envs.ts`):
```typescript
// In envs object
HEALTH_CHECK_TOKEN: getEnv('HEALTH_CHECK_TOKEN', 'dev-health-token')
```

**Usage in index.ts**:
```typescript
import healthRoutes from './routes/health.route';

app.use('/api', healthRoutes);
```

### Transaction Helper

**Location**: `@helper/database/transaction.helper.ts`

```typescript
import { sequelize } from '@/database/connections';
import { Transaction, TransactionOptions } from 'sequelize';
import { logger } from '@/config/logger';

/**
 * Execute a function within a database transaction
 * Automatically commits on success, rolls back on error
 */
export const withTransaction = async <T>(
  callback: (transaction: Transaction) => Promise<T>,
  options?: TransactionOptions
): Promise<T> => {
  const transaction = await sequelize.transaction(options);
  
  try {
    logger.debug('Transaction started', { transactionId: transaction.id });
    
    const result = await callback(transaction);
    
    await transaction.commit();
    logger.debug('Transaction committed', { transactionId: transaction.id });
    
    return result;
  } catch (error) {
    await transaction.rollback();
    logger.error('Transaction rolled back', { 
      transactionId: transaction.id,
      error 
    });
    throw error;
  }
};

/**
 * Execute multiple operations in a transaction with retry logic
 */
export const withTransactionRetry = async <T>(
  callback: (transaction: Transaction) => Promise<T>,
  maxRetries: number = 3,
  retryDelay: number = 1000
): Promise<T> => {
  let lastError: Error;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await withTransaction(callback);
    } catch (error) {
      lastError = error as Error;
      logger.warn('Transaction attempt failed', { attempt, maxRetries, error });
      
      if (attempt < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, retryDelay * attempt));
      }
    }
  }
  
  throw lastError!;
};
```

**Usage in Domain Layer**:
```typescript
// Example: Transfer funds between users
async transferFunds(fromUserId: string, toUserId: string, amount: number) {
  return await withTransaction(async (transaction) => {
    // All operations within the transaction
    const fromUser = await this.userPersistency.findById(fromUserId, transaction);
    const toUser = await this.userPersistency.findById(toUserId, transaction);
    
    if (!fromUser || !toUser) {
      throw new NotFoundError('User');
    }
    
    if (fromUser.balance < amount) {
      throw new ValidationError('Insufficient balance');
    }
    
    // Decrement from sender
    await this.userPersistency.decrementBalance(fromUserId, amount, transaction);
    
    // Increment to receiver
    await this.userPersistency.incrementBalance(toUserId, amount, transaction);
    
    // Create transaction record
    await this.transactionPersistency.create({
      fromUserId,
      toUserId,
      amount,
      type: 'TRANSFER'
    }, transaction);
    
    return { success: true, amount };
  });
}

// With retry logic for high-concurrency operations
async processPayment(orderId: string, amount: number) {
  return await withTransactionRetry(async (transaction) => {
    // Payment processing logic with automatic retry
    const order = await this.orderPersistency.findById(orderId, transaction);
    
    if (order.status !== 'PENDING') {
      throw new ValidationError('Order already processed');
    }
    
    await this.orderPersistency.updateStatus(orderId, 'PAID', transaction);
    await this.paymentPersistency.create({ orderId, amount }, transaction);
    
    return order;
  }, 3, 500); // 3 retries, 500ms delay
}
```

**Update Persistency Methods** to accept optional transaction:
```typescript
// user.persistency.interface.ts
export interface IUserPersistency {
  findById(id: string, transaction?: Transaction): Promise<User | null>;
  update(id: string, data: any, transaction?: Transaction): Promise<User | null>;
  decrementBalance(id: string, amount: number, transaction?: Transaction): Promise<void>;
  incrementBalance(id: string, amount: number, transaction?: Transaction): Promise<void>;
}

// user.persistency.ts
async findById(id: string, transaction?: Transaction): Promise<User | null> {
  return await User.findByPk(id, { transaction });
}

async update(id: string, data: any, transaction?: Transaction): Promise<User | null> {
  const [, users] = await User.update(data, { 
    where: { id },
    returning: true,
    transaction
  });
  return users[0] || null;
}
```

### Local Cache Service (No Redis Required)

**Location**: `services/cache.service.ts`

A simple in-memory cache with LRU eviction and TTL support. No external dependencies.

```typescript
import { logger } from '@/config/logger';

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
  accessCount: number;
  lastAccessed: number;
}

interface CacheStats {
  size: number;
  itemCount: number;
  hitRate: number;
  maxSize: number;
}

class LocalCacheService {
  private cache = new Map<string, CacheEntry<any>>();
  private maxSize: number = 1000; // Max 1000 items
  private hits: number = 0;
  private misses: number = 0;
  private cleanupInterval: NodeJS.Timeout;

  constructor() {
    // Cleanup expired entries every 5 minutes
    this.cleanupInterval = setInterval(() => {
      this.cleanup();
    }, 5 * 60 * 1000);
  }

  /**
   * Get value from cache
   */
  async get<T>(key: string): Promise<T | null> {
    const entry = this.cache.get(key);
    
    if (!entry) {
      this.misses++;
      return null;
    }
    
    // Check if expired
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      this.misses++;
      return null;
    }
    
    // Update access stats
    entry.accessCount++;
    entry.lastAccessed = Date.now();
    this.hits++;
    
    logger.debug('Cache hit', { key, accessCount: entry.accessCount });
    return entry.value;
  }

  /**
   * Set value in cache
   */
  async set(key: string, value: any, ttl: number = 3600): Promise<void> {
    // Check if we need to evict (LRU)
    if (this.cache.size >= this.maxSize) {
      this.evictLRU();
    }
    
    const entry: CacheEntry<any> = {
      value,
      expiresAt: Date.now() + (ttl * 1000),
      accessCount: 0,
      lastAccessed: Date.now()
    };
    
    this.cache.set(key, entry);
    logger.debug('Cache set', { key, ttl, cacheSize: this.cache.size });
  }

  /**
   * Delete key from cache
   */
  async del(key: string): Promise<void> {
    const deleted = this.cache.delete(key);
    if (deleted) {
      logger.debug('Cache deleted', { key });
    }
  }

  /**
   * Delete all keys matching a pattern
   */
  async invalidatePattern(pattern: string): Promise<void> {
    const regex = new RegExp(pattern.replace('*', '.*'));
    let count = 0;
    
    for (const key of this.cache.keys()) {
      if (regex.test(key)) {
        this.cache.delete(key);
        count++;
      }
    }
    
    logger.debug('Cache pattern invalidated', { pattern, count });
  }

  /**
   * Clear all cache
   */
  async clear(): Promise<void> {
    const size = this.cache.size;
    this.cache.clear();
    this.hits = 0;
    this.misses = 0;
    logger.info('Cache cleared', { previousSize: size });
  }

  /**
   * Get cache statistics
   */
  async getStats(): Promise<CacheStats> {
    const size = this.calculateSize();
    const total = this.hits + this.misses;
    
    return {
      size, // in bytes
      itemCount: this.cache.size,
      hitRate: total > 0 ? (this.hits / total) * 100 : 0,
      maxSize: this.maxSize
    };
  }

  /**
   * Evict least recently used item
   */
  private evictLRU(): void {
    let lruKey: string | null = null;
    let lruTime = Date.now();
    
    for (const [key, entry] of this.cache.entries()) {
      if (entry.lastAccessed < lruTime) {
        lruTime = entry.lastAccessed;
        lruKey = key;
      }
    }
    
    if (lruKey) {
      this.cache.delete(lruKey);
      logger.debug('Cache LRU eviction', { key: lruKey });
    }
  }

  /**
   * Cleanup expired entries
   */
  private cleanup(): void {
    const now = Date.now();
    let cleaned = 0;
    
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiresAt) {
        this.cache.delete(key);
        cleaned++;
      }
    }
    
    if (cleaned > 0) {
      logger.info('Cache cleanup', { cleaned, remaining: this.cache.size });
    }
  }

  /**
   * Calculate approximate cache size in bytes
   */
  private calculateSize(): number {
    let size = 0;
    
    for (const [key, entry] of this.cache.entries()) {
      // Rough estimation
      size += key.length * 2; // UTF-16 characters
      size += JSON.stringify(entry.value).length * 2;
      size += 32; // Metadata overhead
    }
    
    return size;
  }

  /**
   * Cleanup on shutdown
   */
  destroy(): void {
    clearInterval(this.cleanupInterval);
    this.cache.clear();
  }
}

export const cacheService = new LocalCacheService();

// Graceful shutdown
process.on('SIGTERM', () => {
  cacheService.destroy();
});
```

**Caching Decorator**:
```typescript
// @helper/decorators/cacheable.decorator.ts
import { cacheService } from '@/services/cache.service';

export function Cacheable(ttl: number = 3600, keyPrefix?: string) {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      const prefix = keyPrefix || target.constructor.name;
      const cacheKey = `${prefix}:${propertyKey}:${JSON.stringify(args)}`;
      
      // Try to get from cache
      const cached = await cacheService.get(cacheKey);
      if (cached !== null) {
        return cached;
      }

      // Execute original method
      const result = await originalMethod.apply(this, args);
      
      // Store in cache
      await cacheService.set(cacheKey, result, ttl);
      
      return result;
    };

    return descriptor;
  };
}
```

**Usage**:
```typescript
// In domain
import { Cacheable } from '@helper/decorators/cacheable.decorator';

export class UserDomain implements IUserDomain {
  @Cacheable(600) // Cache for 10 minutes
  async getUserById(id: string): Promise<SafeUser> {
    const user = await this.userPersistency.findById(id);
    if (!user) {
      throw new NotFoundError('User', id);
    }
    
    const { password, ...safeUser } = user.toJSON();
    return safeUser;
  }

  async updateUserProfile(id: string, data: UpdateUserDto): Promise<User> {
    const user = await this.userPersistency.update(id, data);
    
    // Invalidate cache
    await cacheService.invalidatePattern(`UserDomain:getUserById:*${id}*`);
    
    return user;
  }
}
```

### Background Jobs / Task Queue

**Location**: `services/queue.service.ts`

Simple in-memory queue (no Bull/Redis needed for small projects).

```typescript
import { logger } from '@/config/logger';
import { EventEmitter } from 'events';

export enum QueueName {
  EMAIL = 'email',
  NOTIFICATIONS = 'notifications',
  DATA_PROCESSING = 'data-processing'
}

interface Job<T = any> {
  id: string;
  name: string;
  data: T;
  attempts: number;
  maxAttempts: number;
  createdAt: Date;
  processedAt?: Date;
  error?: string;
}

type JobProcessor<T = any> = (job: Job<T>) => Promise<void>;

class LocalQueueService extends EventEmitter {
  private queues = new Map<QueueName, Job[]>();
  private processors = new Map<QueueName, JobProcessor>();
  private processing = new Set<string>();
  private processInterval: NodeJS.Timeout;

  constructor() {
    super();
    
    // Process jobs every second
    this.processInterval = setInterval(() => {
      this.processJobs();
    }, 1000);
  }

  /**
   * Register a job processor
   */
  process<T>(queueName: QueueName, processor: JobProcessor<T>): void {
    this.processors.set(queueName, processor);
    logger.info('Job processor registered', { queue: queueName });
  }

  /**
   * Add job to queue
   */
  async addJob<T>(
    queueName: QueueName,
    name: string,
    data: T,
    options?: { maxAttempts?: number }
  ): Promise<string> {
    const job: Job<T> = {
      id: `${queueName}-${Date.now()}-${Math.random()}`,
      name,
      data,
      attempts: 0,
      maxAttempts: options?.maxAttempts || 3,
      createdAt: new Date()
    };

    if (!this.queues.has(queueName)) {
      this.queues.set(queueName, []);
    }

    this.queues.get(queueName)!.push(job);
    logger.debug('Job added to queue', { jobId: job.id, queue: queueName, name });
    
    return job.id;
  }

  /**
   * Process all pending jobs
   */
  private async processJobs(): Promise<void> {
    for (const [queueName, jobs] of this.queues.entries()) {
      const processor = this.processors.get(queueName);
      if (!processor) continue;

      // Process first job in queue
      const job = jobs.find(j => !this.processing.has(j.id));
      if (!job) continue;

      this.processing.add(job.id);
      
      try {
        await processor(job);
        
        // Remove from queue on success
        const index = jobs.indexOf(job);
        if (index > -1) {
          jobs.splice(index, 1);
        }
        
        job.processedAt = new Date();
        logger.info('Job processed successfully', { jobId: job.id, queue: queueName });
        
        this.emit('job:completed', { queueName, job });
      } catch (error) {
        job.attempts++;
        job.error = (error as Error).message;
        
        logger.error('Job processing failed', {
          jobId: job.id,
          queue: queueName,
          attempts: job.attempts,
          maxAttempts: job.maxAttempts,
          error
        });

        // Remove if max attempts reached
        if (job.attempts >= job.maxAttempts) {
          const index = jobs.indexOf(job);
          if (index > -1) {
            jobs.splice(index, 1);
          }
          
          this.emit('job:failed', { queueName, job, error });
          logger.error('Job failed after max attempts', { jobId: job.id });
        }
      } finally {
        this.processing.delete(job.id);
      }
    }
  }

  /**
   * Get queue stats
   */
  getQueueStats(queueName: QueueName) {
    const jobs = this.queues.get(queueName) || [];
    return {
      pending: jobs.length,
      processing: Array.from(this.processing).filter(id => 
        id.startsWith(queueName)
      ).length
    };
  }

  /**
   * Cleanup on shutdown
   */
  destroy(): void {
    clearInterval(this.processInterval);
    this.queues.clear();
    this.processors.clear();
    this.processing.clear();
  }
}

export const queueService = new LocalQueueService();

// Graceful shutdown
process.on('SIGTERM', () => {
  queueService.destroy();
});
```

**Define Workers** (`workers/email.worker.ts`):
```typescript
import { queueService, QueueName } from '@/services/queue.service';
import { logger } from '@/config/logger';

interface EmailJobData {
  to: string;
  subject: string;
  body: string;
  html?: string;
}

// Register processor
queueService.process<EmailJobData>(QueueName.EMAIL, async (job) => {
  const { to, subject, body, html } = job.data;
  
  logger.info('Sending email', { to, subject, jobId: job.id });
  
  // Your email sending logic here
  // await emailService.send(to, subject, body, html);
  
  // Simulate delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  logger.info('Email sent successfully', { to, jobId: job.id });
});
```

**Initialize Workers** (`workers/index.ts`):
```typescript
// Import all workers to register processors
import './email.worker';
import './notification.worker';

export { queueService } from '@/services/queue.service';
```

**Usage in Domain**:
```typescript
import { queueService, QueueName } from '@/services/queue.service';

async registerUser(data: RegisterUserDto): Promise<User> {
  const user = await this.userPersistency.create(data);
  
  // Send welcome email in background
  await queueService.addJob(QueueName.EMAIL, 'welcome-email', {
    to: user.email,
    subject: 'Welcome to our platform!',
    body: `Hi ${user.name}, welcome!`
  });
  
  return user;
}
```

### Soft Deletes

**Location**: Database models and persistency layer

```typescript
// database/models/base.model.ts
import { Model, DataTypes } from 'sequelize';

export abstract class BaseModel extends Model {
  public id!: string;
  public createdAt!: Date;
  public updatedAt!: Date;
  public deletedAt?: Date;
}

// database/models/user.model.ts
User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    // ... other fields
  },
  {
    sequelize,
    tableName: 'users',
    timestamps: true,
    paranoid: true, // ← Enables soft delete
    underscored: true
  }
);
```

**Persistency Methods**:
```typescript
// user.persistency.interface.ts
export interface IUserPersistency {
  // ... other methods
  softDelete(id: string, transaction?: Transaction): Promise<void>;
  hardDelete(id: string, transaction?: Transaction): Promise<void>;
  restore(id: string, transaction?: Transaction): Promise<void>;
  findWithDeleted(id: string): Promise<User | null>;
}

// user.persistency.ts
async softDelete(id: string, transaction?: Transaction): Promise<void> {
  await User.destroy({ where: { id }, transaction }); // Soft delete
}

async hardDelete(id: string, transaction?: Transaction): Promise<void> {
  await User.destroy({ where: { id }, force: true, transaction }); // Hard delete
}

async restore(id: string, transaction?: Transaction): Promise<void> {
  await User.restore({ where: { id }, transaction });
}

async findWithDeleted(id: string): Promise<User | null> {
  return await User.findByPk(id, { paranoid: false }); // Include soft-deleted
}
```

**Migration for Soft Delete**:
```javascript
// migrations/YYYYMMDDHHMMSS-add-deleted-at-to-users.js
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('users', 'deleted_at', {
      type: Sequelize.DATE,
      allowNull: true
    });
    
    await queryInterface.addIndex('users', ['deleted_at']);
  },
  
  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('users', 'deleted_at');
  }
};
```

### Audit Trail / Change Tracking

**Location**: `database/models/audit-log.model.ts`

```typescript
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../connections';

export interface AuditLogAttributes {
  id: string;
  userId?: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'READ';
  entity: string;
  entityId: string;
  changes?: any;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
}

export class AuditLog extends Model<AuditLogAttributes> implements AuditLogAttributes {
  public id!: string;
  public userId?: string;
  public action!: 'CREATE' | 'UPDATE' | 'DELETE' | 'READ';
  public entity!: string;
  public entityId!: string;
  public changes?: any;
  public ipAddress?: string;
  public userAgent?: string;
  public readonly createdAt!: Date;
}

AuditLog.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: true
    },
    action: {
      type: DataTypes.ENUM('CREATE', 'UPDATE', 'DELETE', 'READ'),
      allowNull: false
    },
    entity: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    entityId: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    changes: {
      type: DataTypes.JSONB,
      allowNull: true
    },
    ipAddress: {
      type: DataTypes.STRING(45),
      allowNull: true
    },
    userAgent: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false
    }
  },
  {
    sequelize,
    tableName: 'audit_logs',
    timestamps: true,
    updatedAt: false,
    underscored: true,
    indexes: [
      { fields: ['user_id'] },
      { fields: ['entity', 'entity_id'] },
      { fields: ['created_at'] }
    ]
  }
);
```

**Audit Service** (`services/audit.service.ts`):
```typescript
import { AuditLog } from '@/database/models/audit-log.model';
import { logger } from '@/config/logger';

export class AuditService {
  async log(
    action: 'CREATE' | 'UPDATE' | 'DELETE' | 'READ',
    entity: string,
    entityId: string,
    userId?: string,
    changes?: any,
    ipAddress?: string,
    userAgent?: string
  ): Promise<void> {
    try {
      await AuditLog.create({
        userId,
        action,
        entity,
        entityId,
        changes,
        ipAddress,
        userAgent
      });
      
      logger.debug('Audit log created', { action, entity, entityId, userId });
    } catch (error) {
      logger.error('Failed to create audit log', { error, action, entity, entityId });
    }
  }

  async getEntityHistory(entity: string, entityId: string) {
    return await AuditLog.findAll({
      where: { entity, entityId },
      order: [['createdAt', 'DESC']]
    });
  }

  async getUserActivity(userId: string, limit: number = 50) {
    return await AuditLog.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']],
      limit
    });
  }
}

export const auditService = new AuditService();
```

**Audit Middleware** (`middlewares/audit.middleware.ts`):
```typescript
import { Request, Response, NextFunction } from 'express';
import { auditService } from '@/services/audit.service';

export const auditMiddleware = (action: 'CREATE' | 'UPDATE' | 'DELETE', entity: string) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const originalJson = res.json.bind(res);
    
    res.json = function (body: any) {
      if (body.success && req.user) {
        const ipAddress = req.ip || req.connection.remoteAddress;
        const userAgent = req.headers['user-agent'];
        
        auditService.log(
          action,
          entity,
          body.data?.id || req.params.id,
          req.user.id,
          body.data,
          ipAddress,
          userAgent
        ).catch(err => {
          // Don't fail the request if audit fails
          logger.error('Audit logging failed', { error: err });
        });
      }
      
      return originalJson(body);
    };
    
    next();
  };
};
```

**Usage**:
```typescript
// In routes
import { auditMiddleware } from '@/middlewares/audit.middleware';

router.post('/users', 
  authMiddleware,
  validateDto(CreateUserDtoSchema),
  auditMiddleware('CREATE', 'User'),
  async (req, res, next) => {
    // ... handler
  }
);

router.put('/users/:id',
  authMiddleware,
  validateDto(UpdateUserDtoSchema),
  auditMiddleware('UPDATE', 'User'),
  async (req, res, next) => {
    // ... handler
  }
);

router.delete('/users/:id',
  authMiddleware,
  auditMiddleware('DELETE', 'User'),
  async (req, res, next) => {
    // ... handler
  }
);
```

### Testing (api/)
**CRITICAL**: The backend must have comprehensive tests to ensure nothing breaks with changes.

- **Test Framework**: Jest with TypeScript support
- **Test Structure**: Mirror the source structure in `__tests__/` directories
- **Test Types**:
  - **Unit Tests**: Test individual functions, services, and repositories
  - **Integration Tests**: Test API endpoints and database interactions
  - **E2E Tests**: Test complete user flows
- **Coverage Requirements**:
  - Minimum 80% code coverage
  - All domain classes must have unit tests
  - All routes must have integration tests
  - Critical flows must have E2E tests
- **Test Files**: Use `.test.ts` or `.spec.ts` suffix
- **Mocking**: Mock external dependencies (database, third-party APIs)
- **Dependency Injection Benefits for Testing**:
  - Easy to create mock implementations of interfaces
  - Test domain logic without database
  - Test routes without real domain implementation
  - Isolated unit tests for each layer
- **Before Changes**: Run test suite to ensure current state is stable
- **After Changes**: 
  1. Update/add tests for modified code
  2. Run full test suite
  3. Verify all tests pass before committing

#### Testing Examples with Dependency Injection

**Mocking Persistency in Domain Tests**:
```typescript
// user.domain.test.ts
import { UserDomain } from '../domain/user.domain';
import { IUserPersistency } from '../persistency/user.persistency.interface';

// Create mock implementation of interface
const mockPersistency: IUserPersistency = {
  create: jest.fn(),
  findById: jest.fn(),
  findByEmail: jest.fn(),
  findAll: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  findActive: jest.fn(),
  searchByName: jest.fn()
};

describe('UserDomain', () => {
  let userDomain: UserDomain;

  beforeEach(() => {
    // Inject mock instead of real persistency
    userDomain = new UserDomain(mockPersistency);
    jest.clearAllMocks();
  });

  describe('registerUser', () => {
    it('should create user with hashed password', async () => {
      // Arrange
      const userData = { email: 'test@example.com', password: 'password123' };
      (mockPersistency.findByEmail as jest.Mock).mockResolvedValue(null);
      (mockPersistency.create as jest.Mock).mockResolvedValue({ id: '1', ...userData });

      // Act
      const result = await userDomain.registerUser(userData);

      // Assert
      expect(mockPersistency.findByEmail).toHaveBeenCalledWith(userData.email);
      expect(mockPersistency.create).toHaveBeenCalled();
      expect(result).toBeDefined();
    });

    it('should throw error if email already exists', async () => {
      // Arrange
      const userData = { email: 'test@example.com', password: 'password123' };
      (mockPersistency.findByEmail as jest.Mock).mockResolvedValue({ id: '1', email: userData.email });

      // Act & Assert
      await expect(userDomain.registerUser(userData)).rejects.toThrow('Email already registered');
    });
  });
});
```

**Mocking Domain in Route Tests**:
```typescript
// user.route.test.ts
import request from 'supertest';
import express from 'express';
import { IUserDomain } from '../domain/user.domain.interface';
import userRouter from '../route/user.route';

// Create mock implementation of domain interface
const mockDomain: IUserDomain = {
  registerUser: jest.fn(),
  getUserById: jest.fn(),
  updateUserProfile: jest.fn(),
  deleteUser: jest.fn()
};

// Create express app for testing
const app = express();
app.use(express.json());
app.use('/users', userRouter);

describe('User Routes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /users/register', () => {
    it('should register user successfully', async () => {
      // Arrange
      const userData = { email: 'test@example.com', password: 'password123' };
      const mockUser = { id: '1', email: userData.email, role: 'user' };
      (mockDomain.registerUser as jest.Mock).mockResolvedValue(mockUser);

      // Act
      const response = await request(app)
        .post('/users/register')
        .send(userData);

      // Assert
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(mockUser);
    });

    it('should return 400 on validation error', async () => {
      // Arrange
      (mockDomain.registerUser as jest.Mock).mockRejectedValue(new Error('Validation failed'));

      // Act
      const response = await request(app)
        .post('/users/register')
        .send({ email: 'invalid' });

      // Assert
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });
});
```

### Database Migrations (Sequelize)
**CRITICAL RULE**: NEVER edit existing migration files. Always create new migrations for changes.

- **Migration Tool**: Sequelize CLI
- **Migration Files**: Located in `api/src/database/migrations/`
- **File Naming**: Sequelize auto-generates with timestamp: `YYYYMMDDHHMMSS-description.js`
- **Commands**:
  - Create migration: `npx sequelize-cli migration:generate --name description`
  - Run migrations: `npx sequelize-cli db:migrate`
  - Rollback last: `npx sequelize-cli db:migrate:undo`
  - Rollback all: `npx sequelize-cli db:migrate:undo:all`
- **Workflow**:
  1. ⚠️ **BEFORE creating/modifying any migration**: Claude MUST ask for confirmation
  2. Generate new migration with `sequelize-cli migration:generate`
  3. Never modify existing migration files
  4. Implement `up` and `down` methods for reversible migrations
  5. Test migration on local database before committing
  6. Document any breaking changes in CHANGELOG
- **Example**:
  ```javascript
  // 20250119120000-add-user-role.js
  module.exports = {
    up: async (queryInterface, Sequelize) => {
      await queryInterface.addColumn('users', 'role', {
        type: Sequelize.STRING(50),
        allowNull: false,
        defaultValue: 'user'
      });
    },
    
    down: async (queryInterface, Sequelize) => {
      await queryInterface.removeColumn('users', 'role');
    }
  };
  ```
- **Migration Best Practices**:
  - Always provide `down` method for rollback capability
  - Use transactions for complex migrations
  - Test migrations on development database first
  - Include descriptive migration names
  - Document schema changes in comments

## Database Architecture

### Sequelize ORM Configuration

The project uses **Sequelize** as the ORM for PostgreSQL with a **modular connection architecture** following SOLID principles.

### Connection Management (SOLID Principles)

**Directory Structure**:
```
api/src/database/
├── config/
│   ├── database.config.ts          # Database configuration loader
│   └── sequelize.config.ts         # Sequelize-specific config
├── connections/
│   ├── connection.interface.ts     # Connection interface (abstraction)
│   ├── connection.factory.ts       # Factory for creating connections
│   ├── postgres.connection.ts      # PostgreSQL connection implementation
│   └── index.ts                    # Export all connections
├── models/
│   ├── index.ts                    # Model aggregator and associations
│   ├── user.model.ts               # User model
│   ├── bet.model.ts                # Bet model
│   └── ...                         # Other models
├── migrations/
│   └── YYYYMMDDHHMMSS-description.js
└── seeders/
    └── YYYYMMDDHHMMSS-seed-name.js
```

### Connection Interface Pattern

**1. Define Connection Interface** (`connection.interface.ts`):
```typescript
// Abstraction for database connections
export interface IDatabaseConnection {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  getConnection(): any;
  isConnected(): boolean;
  testConnection(): Promise<boolean>;
}
```

**2. Implement Connection** (`postgres.connection.ts`):
```typescript
import { Sequelize } from 'sequelize';
import { IDatabaseConnection } from './connection.interface';

export class PostgresConnection implements IDatabaseConnection {
  private sequelize: Sequelize | null = null;
  private connected: boolean = false;

  constructor(private config: any) {}

  async connect(): Promise<void> {
    this.sequelize = new Sequelize(
      this.config.database,
      this.config.username,
      this.config.password,
      {
        host: this.config.host,
        port: this.config.port,
        dialect: 'postgres',
        logging: this.config.logging,
        pool: this.config.pool
      }
    );
    
    await this.testConnection();
    this.connected = true;
  }

  async disconnect(): Promise<void> {
    if (this.sequelize) {
      await this.sequelize.close();
      this.connected = false;
    }
  }

  getConnection(): Sequelize {
    if (!this.sequelize) {
      throw new Error('Database not connected');
    }
    return this.sequelize;
  }

  isConnected(): boolean {
    return this.connected;
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.sequelize?.authenticate();
      return true;
    } catch (error) {
      throw new Error(`Unable to connect to database: ${error}`);
    }
  }
}
```

**3. Connection Factory** (`connection.factory.ts`):
```typescript
import { IDatabaseConnection } from './connection.interface';
import { PostgresConnection } from './postgres.connection';

export class ConnectionFactory {
  static createConnection(
    type: 'postgres' | 'mysql' | 'sqlite',
    config: any
  ): IDatabaseConnection {
    switch (type) {
      case 'postgres':
        return new PostgresConnection(config);
      // Future database types can be added here
      default:
        throw new Error(`Unsupported database type: ${type}`);
    }
  }
}
```

**4. Database Configuration** (`database.config.ts`):
```typescript
import dotenv from 'dotenv';

dotenv.config();

export const databaseConfig = {
  development: {
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'app_dev',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    dialect: 'postgres',
    logging: console.log,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  },
  test: {
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME_TEST || 'app_test',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    dialect: 'postgres',
    logging: false
  },
  production: {
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '5432'),
    dialect: 'postgres',
    logging: false,
    pool: {
      max: 20,
      min: 5,
      acquire: 60000,
      idle: 10000
    },
    ssl: process.env.DB_SSL === 'true'
  }
};

export const getConfig = () => {
  const env = process.env.NODE_ENV || 'development';
  return databaseConfig[env];
};
```

**5. Initialize Connection** (`index.ts`):
```typescript
import { ConnectionFactory } from './connections/connection.factory';
import { getConfig } from './config/database.config';

const config = getConfig();
const dbConnection = ConnectionFactory.createConnection('postgres', config);

export const initializeDatabase = async () => {
  await dbConnection.connect();
  console.log('Database connected successfully');
};

export const closeDatabase = async () => {
  await dbConnection.disconnect();
  console.log('Database connection closed');
};

export const sequelize = dbConnection.getConnection();
```

### Sequelize Models

**Model Definition Example** (`user.model.ts`):
```typescript
import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../connections';

// Example: User model (adapt to your domain)
interface UserAttributes {
  id: string;
  email: string;
  password: string;
  role: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface UserCreationAttributes extends Optional<UserAttributes, 'id'> {}

export class User extends Model<UserAttributes, UserCreationAttributes> 
  implements UserAttributes {
  public id!: string;
  public email!: string;
  public password!: string;
  public role!: string;
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true
      }
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    role: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'user'
    }
  },
  {
    sequelize,
    tableName: 'users',
    timestamps: true,
    underscored: true
  }
);
```

**Model Associations** (`models/index.ts`):
```typescript
// Example associations - adapt to your domain models
import { User } from './user.model';
import { Order } from './order.model';
import { Product } from './product.model';

// Define associations between models
User.hasMany(Order, { foreignKey: 'userId', as: 'orders' });
Order.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Product.hasMany(Order, { foreignKey: 'productId', as: 'orders' });
Order.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

export { User, Order, Product };
```

### Repository Pattern with Sequelize

**Example Repository** (`user.repository.ts`):
```typescript
import { User } from '@/database/models/user.model';

export class UserRepository {
  async create(data: any): Promise<User> {
    return await User.create(data);
  }

  async findById(id: string): Promise<User | null> {
    return await User.findByPk(id);
  }

  async findByEmail(email: string): Promise<User | null> {
    return await User.findOne({ where: { email } });
  }

  async findAll(options?: any): Promise<{ rows: User[], count: number }> {
    return await User.findAndCountAll(options);
  }

  async update(id: string, data: any): Promise<[number, User[]]> {
    return await User.update(data, { 
      where: { id },
      returning: true 
    });
  }

  async delete(id: string): Promise<number> {
    return await User.destroy({ where: { id } });
  }
}
```

### Environment Variables for Database

```bash
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=quiniapp_dev
DB_NAME_TEST=quiniapp_test
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_SSL=false

# For deployed databases (e.g., Railway, Heroku, AWS RDS)
DATABASE_URL=postgresql://user:password@host:port/database
```

### Benefits of Modular Connection Architecture

1. **Single Responsibility**: Each connection class handles one database type
2. **Open/Closed**: Easy to add new database types without modifying existing code
3. **Dependency Inversion**: Depend on `IDatabaseConnection` interface, not concrete implementations
4. **Testability**: Easy to mock connections for testing
5. **Flexibility**: Switch between local and deployed databases via configuration
6. **Multiple Connections**: Can manage multiple database connections simultaneously

### Using Multiple Connections (Advanced)

```typescript
// For multi-database scenarios
const primaryDB = ConnectionFactory.createConnection('postgres', primaryConfig);
const analyticsDB = ConnectionFactory.createConnection('postgres', analyticsConfig);

await primaryDB.connect();
await analyticsDB.connect();

// Use different connections in different repositories
export const primarySequelize = primaryDB.getConnection();
export const analyticsSequelize = analyticsDB.getConnection();
```

### Frontend Web (web/)

- **Framework**: Next.js with React 18 and TypeScript
- **Routing**: Next.js App Router
- **Styling**: Tailwind CSS with shadcn/ui base components
- **State Management**:
  - Zustand for global state
  - TanStack Query for server state and caching
- **Forms**: React Hook Form with Zod validation
- **UI Components**: Atomic Design Pattern
- **Date Handling**: `dayjs` for all date manipulation and formatting
- **Lists**: Infinite scroll implementation for all list views
- **Structure**:
  - `app/` - Next.js app directory with routes and layouts
  - `components/` - Reusable UI components organized by Atomic Design:
    - `atoms/` - Basic building blocks (Button, Input, Label, wrappers, etc.)
    - `molecules/` - Simple component combinations (FormField, SearchBar, etc.)
    - `organisms/` - Complex components (Header, DataTable, UserCard, etc.)
    - Only shadcn/ui components used as base
  - `features/` - Feature-specific components and logic (page-specific features)
  - `providers/` - React global context providers (Auth, Theme, Modal, Clock)
  - `hooks/` - Custom React hooks
  - `lib/` - Utility functions and configurations
  - `types/` - TypeScript type definitions
  - **Note**: All directories use `kebab-case` naming

### File Naming Conventions

**All Project (api/, web/, helper/):**
- **Directories**: `kebab-case` (e.g., `user-profile/`, `auth-forms/`, `error-messages/`)

**Frontend (web/):**
- **Files**: `CamelCase` (e.g., `UserProfile.tsx`, `LoginForm.tsx`)
- **Components**: 
  - `atoms/Button.tsx`
  - `molecules/SearchBar.tsx`
  - `organisms/UserDashboard.tsx`

**Backend (api/):**
- **Files**: `kebab-case` (e.g., `user.domain.ts`, `auth.route.ts`)

**Helper (helper/):**
- **Files**: `camelCase` with descriptive suffix (e.g., `stringHelper.ts`, `dateFormatter.ts`, `validationUtils.ts`)
- Pattern: `functionalityHelper.ts` or `specificPurpose.ts`

### Shared Helper (helper/)
- Shared utilities, types, and functions used across API and web workspaces
- Contains validation schemas, parsing functions, and common business logic
- TypeScript modules with no build step (consumed directly by other workspaces)
- Accessible via `@helper/` path alias from any workspace

## Key Technologies
- **TypeScript**: Used throughout all workspaces with shared base config
- **Next.js**: React framework with App Router for frontend
- **Express.js**: Backend framework for RESTful API
- **Sequelize**: ORM for PostgreSQL with TypeScript support
- **PostgreSQL**: Relational database (local or deployed)
- **JWT**: JSON Web Tokens for authentication and authorization
- **Session Management**: Cookie-based sessions with configurable duration
- **Zod**: Schema validation across frontend and backend (DTOs)
- **ESLint + Prettier**: Code linting and formatting with shared configuration
- **Husky + lint-staged**: Git hooks for code quality
- **semantic-release**: Automated versioning and changelog generation
- **Express + CORS**: Backend with proper CORS configuration for multiple environments
- **TanStack Query**: Data fetching and caching on frontend
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **shadcn/ui**: Base UI component library (only source for components)
- **dotenv**: Environment variable management
- **dayjs**: Date and time manipulation library
- **Jest**: Testing framework for backend with TypeScript support
- **Swagger**: API documentation (local environment only)
- **pnpm**: Package manager for monorepo management
- **ts-node-dev**: Fast TypeScript execution and reloading for development
- **Winston**: Structured logging library
- **Morgan**: HTTP request logger middleware
- **express-rate-limit**: Rate limiting middleware
- **uuid**: UUID generation for request IDs and entities

## CI/CD

### GitHub Actions
- **Workflow Files**: Located in `.github/workflows/`
- **Pipeline Stages**:
  1. **Lint**: Run ESLint and Prettier checks
  2. **Test**: Run test suite with coverage reporting
  3. **Build**: Build all workspaces
  4. **Deploy**: Deploy to staging/production
- **Triggers**:
  - Push to `main` → Deploy to production
  - Push to `develop` → Deploy to staging
  - Pull requests → Run tests and linting
- **Package Manager**: Uses `pnpm` for fast, efficient installs in CI

### Deployment
- **Environment Variables**: Managed via GitHub Secrets
- **Environments**: 
  - `development` - Local development
  - `staging` - Pre-production testing
  - `production` - Live environment

## Development Tools

### ts-node-dev

**Purpose**: Fast TypeScript execution and hot reload during development.

**Configuration** (`api/package.json`):
```json
{
  "scripts": {
    "dev": "ts-node-dev --respawn --transpile-only --ignore-watch node_modules src/index.ts",
    "dev:debug": "ts-node-dev --inspect --respawn --transpile-only src/index.ts"
  },
  "devDependencies": {
    "ts-node-dev": "^2.0.0"
  }
}
```

**Features**:
- ✅ **Fast restarts**: Only recompiles changed files
- ✅ **TypeScript support**: No build step needed
- ✅ **Watch mode**: Auto-restart on file changes
- ✅ **Debug support**: Works with VS Code debugger
- ✅ **Transpile only**: Skips type checking for speed (use `tsc --noEmit` separately)

**VS Code Debug Configuration** (`.vscode/launch.json`):
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Debug API",
      "runtimeExecutable": "pnpm",
      "runtimeArgs": ["run", "dev:debug"],
      "skipFiles": ["<node_internals>/**"],
      "console": "integratedTerminal",
      "internalConsoleOptions": "neverOpen"
    }
  ]
}
```

### semantic-release

**Purpose**: Automated versioning, changelog generation, and package publishing based on conventional commits.

**Configuration** (`.releaserc.json`):
```json
{
  "branches": ["main", "master"],
  "plugins": [
    [
      "@semantic-release/commit-analyzer",
      {
        "preset": "conventionalcommits",
        "releaseRules": [
          { "type": "feat", "release": "minor" },
          { "type": "fix", "release": "patch" },
          { "type": "perf", "release": "patch" },
          { "type": "refactor", "release": "patch" },
          { "breaking": true, "release": "major" }
        ]
      }
    ],
    [
      "@semantic-release/release-notes-generator",
      {
        "preset": "conventionalcommits",
        "presetConfig": {
          "types": [
            { "type": "feat", "section": "Features" },
            { "type": "fix", "section": "Bug Fixes" },
            { "type": "perf", "section": "Performance Improvements" },
            { "type": "refactor", "section": "Code Refactoring" },
            { "type": "docs", "section": "Documentation", "hidden": false },
            { "type": "style", "hidden": true },
            { "type": "chore", "hidden": true },
            { "type": "test", "section": "Tests", "hidden": false }
          ]
        }
      }
    ],
    [
      "@semantic-release/changelog",
      {
        "changelogFile": "CHANGELOG.md"
      }
    ],
    [
      "@semantic-release/npm",
      {
        "npmPublish": false
      }
    ],
    [
      "@semantic-release/git",
      {
        "assets": ["CHANGELOG.md", "package.json", "pnpm-lock.yaml"],
        "message": "chore(release): ${nextRelease.version} [skip ci]\n\n${nextRelease.notes}"
      }
    ],
    "@semantic-release/github"
  ]
}
```

**Commit Message Convention**:
```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types**:
- `feat`: A new feature (triggers **minor** version bump)
- `fix`: A bug fix (triggers **patch** version bump)
- `perf`: Performance improvement (triggers **patch** version bump)
- `refactor`: Code refactoring (triggers **patch** version bump)
- `docs`: Documentation changes (no version bump)
- `style`: Code style changes (no version bump)
- `test`: Adding or updating tests (no version bump)
- `chore`: Maintenance tasks (no version bump)
- `BREAKING CHANGE`: In footer (triggers **major** version bump)

**Examples**:
```bash
# Minor version bump (1.0.0 → 1.1.0)
feat(auth): add OAuth2 authentication

# Patch version bump (1.0.0 → 1.0.1)
fix(user): resolve email validation bug

# Major version bump (1.0.0 → 2.0.0)
feat(api): redesign user endpoints

BREAKING CHANGE: User API endpoints now use /v2/users format
```

**GitHub Actions Integration** (`.github/workflows/release.yml`):
```yaml
name: Release

on:
  push:
    branches:
      - main

jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
        with:
          fetch-depth: 0
          persist-credentials: false

      - uses: pnpm/action-setup@v2
        with:
          version: 8

      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'pnpm'

      - name: Install dependencies
        run: pnpm install --frozen-lockfile

      - name: Run tests
        run: pnpm run test

      - name: Release
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          NPM_TOKEN: ${{ secrets.NPM_TOKEN }}
        run: pnpm run release
```

**Installation**:
```bash
pnpm add -D @semantic-release/changelog @semantic-release/git @semantic-release/github semantic-release
```

**Package.json**:
```json
{
  "scripts": {
    "release": "semantic-release"
  }
}
```

**Benefits**:
- ✅ **Automated versioning**: No manual version bumps
- ✅ **Changelog generation**: Auto-generated from commits
- ✅ **Git tags**: Automatic tagging of releases
- ✅ **GitHub releases**: Auto-created with notes
- ✅ **Enforces conventions**: Team follows commit standards

## Package Dependencies

### API Workspace Dependencies

**Production Dependencies** (`api/package.json`):
```json
{
  "dependencies": {
    "express": "^4.18.2",
    "express-rate-limit": "^7.1.5",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "sequelize": "^6.35.2",
    "pg": "^8.11.3",
    "pg-hstore": "^2.3.4",
    "jsonwebtoken": "^9.0.2",
    "bcryptjs": "^2.4.3",
    "zod": "^3.22.4",
    "dayjs": "^1.11.10",
    "winston": "^3.11.0",
    "morgan": "^1.10.0",
    "uuid": "^9.0.1"
  }
}
```

**Development Dependencies**:
```json
{
  "devDependencies": {
    "@types/express": "^4.17.21",
    "@types/node": "^20.10.6",
    "@types/cors": "^2.8.17",
    "@types/jsonwebtoken": "^9.0.5",
    "@types/bcryptjs": "^2.4.6",
    "@types/morgan": "^1.9.9",
    "@types/uuid": "^9.0.7",
    "typescript": "^5.3.3",
    "ts-node-dev": "^2.0.0",
    "jest": "^29.7.0",
    "@types/jest": "^29.5.11",
    "ts-jest": "^29.1.1",
    "supertest": "^6.3.3",
    "@types/supertest": "^6.0.2",
    "eslint": "^8.56.0",
    "prettier": "^3.1.1",
    "@semantic-release/changelog": "^6.0.3",
    "@semantic-release/git": "^10.0.1",
    "@semantic-release/github": "^9.2.6",
    "semantic-release": "^22.0.12",
    "husky": "^8.0.3",
    "lint-staged": "^15.2.0"
  }
}
```

### Helper Workspace Dependencies

**Production Dependencies** (`helper/package.json`):
```json
{
  "dependencies": {
    "zod": "^3.22.4",
    "dayjs": "^1.11.10"
  }
}
```

### Installation Commands

```bash
# Install all workspaces
pnpm install

# Install specific workspace
pnpm --filter api install
pnpm --filter web install
pnpm --filter helper install

# Add dependency to specific workspace
pnpm --filter api add express-rate-limit
pnpm --filter api add -D @types/express

# Update all dependencies
pnpm update -r

# Check for outdated packages
pnpm outdated -r
```

## Development Workflow

1. Start API server: `pnpm run api` (port 3000)
2. Start web dev server: `pnpm run web` (Next.js will proxy API calls)
3. Web dev server automatically proxies `/api` requests to the backend
4. Both servers support hot reloading during development
5. Access Swagger docs at `http://localhost:3000/docs` (local only)

### Before Making Changes
1. Review existing code and tests
2. Run test suite: `pnpm run test:api`
3. Ensure all tests pass

### Making Changes
1. Follow SOLID, DRY, and KISS principles
2. Maintain separation of concerns (Controller → Service → Repository)
3. Write tests for new functionality
4. Use TypeScript strictly (no `any` types unless absolutely necessary)
5. Follow naming conventions
6. Use path aliases (`@/` and `@helper/`)

### For Database Changes
⚠️ **STOP**: Before creating or modifying migrations, Claude MUST ask:
> "I need to create/modify a database migration. Should I proceed with creating a new migration file?"

Wait for confirmation before proceeding.

### After Making Changes
1. Run tests: `pnpm run test`
2. Fix any broken tests
3. Update/add tests for new code
4. Verify test coverage
5. Run linter: `pnpm run lint`
6. Format code: `pnpm run format`

## Documentation & Change Management

### CHANGELOGs
Each workspace maintains its own CHANGELOG to track all modifications, additions, and fixes:

- **`web/CHANGELOG.md`** - Frontend changes (components, hooks, pages, styling, routing)
- **`api/CHANGELOG.md`** - Backend changes (controllers, services, routes, repositories, middleware)
- **`helper/CHANGELOG.md`** - Shared code changes (types, utilities, configurations, schemas)

### CHANGELOG Update Process
⚠️ **AUTOMATIC WITH CONFIRMATION**: When changes are made, Claude MUST ask before updating CHANGELOG:

> "I've made changes to [workspace]. Should I update the CHANGELOG.md now, or are you planning more changes in this session?"

**Options**:
1. **Update now** - If changes are complete and ready to document
2. **Wait** - If more prompts/changes are coming in the current work session

This prevents premature CHANGELOG entries when work is still in progress.

### Change Documentation Guidelines

**IMPORTANT**: When making changes to any workspace, you MUST update the corresponding CHANGELOG.md file (after confirmation).

#### Format
CHANGELOGs follow [Keep a Changelog](https://keepachangelog.com/) format:

```markdown
## [Unreleased]

### Added - YYYY-MM-DD
- New features and functionality

### Changed - YYYY-MM-DD
- Modifications to existing functionality

### Fixed - YYYY-MM-DD
- Bug fixes and corrections

### Removed - YYYY-MM-DD
- Removed features or deprecated code
```

#### What to Document
- ✅ New features, components, or endpoints
- ✅ Changes to existing functionality or behavior
- ✅ Bug fixes
- ✅ Breaking changes (with migration guide)
- ✅ Configuration changes
- ✅ Dependency updates (if significant)
- ✅ Database schema changes
- ✅ API endpoint modifications
- ✅ New services or repositories
- ✅ Test additions or modifications
- ❌ Trivial changes (typo fixes, code formatting)
- ❌ Work-in-progress commits

#### Entry Structure
Each entry should include:
1. **Category** (Added/Changed/Fixed/Removed)
2. **Date** (YYYY-MM-DD)
3. **Clear description** of what changed
4. **File path** or component name
5. **Why** the change was made (if not obvious)
6. **Migration notes** (for breaking changes)

#### Example Entry
```markdown
### Added - 2025-11-19

#### Session Management
- **Session Configuration File**: Created centralized session config in `@helper/config/session.config.ts`
  - `SESSION_DURATION_MS`: 3 hours session timeout from last activity
  - Use case: Unified session management across frontend and backend

#### User Module - Domain Layer
- **UserDomain**: Created business logic layer in `api/src/modules/user/domain/user.domain.ts`
  - Handles user registration with email validation
  - Enforces business rules for profile updates
  - Orchestrates persistency calls and password hashing
  - Implements SOLID principles with single responsibility

#### User Module - Persistency Layer  
- **UserPersistency**: Created data access layer in `api/src/modules/user/persistency/user.persistency.ts`
  - CRUD operations using Sequelize User model
  - Query methods for finding by email and status
  - No business logic, pure data operations

#### User Module - Service Layer
- **UserStatusService**: Created auxiliary service in `api/src/modules/user/service/user-status.service.ts`
  - Module health checks and status monitoring
  - User metrics and statistics (outside main data flow)
  - Performance monitoring utilities
```

### Workspace-Specific Guidelines

#### Web CHANGELOG (`web/CHANGELOG.md`)
Document:
- Component additions/modifications (atoms, molecules, organisms)
- Hook changes (mutations, queries)
- Route/page additions
- Context/Provider changes
- UI/UX improvements
- State management updates
- Feature implementations
- Infinite scroll implementations

#### API CHANGELOG (`api/CHANGELOG.md`)
Document:
- New endpoints
- Route modifications
- Domain/Persistency/Service changes
- Middleware updates
- Database queries changes
- Authentication/Authorization changes
- Test additions/modifications
- Migration file creation
- Pagination implementations
- Error handling improvements
- Layer refactoring (route/domain/persistency/service)

#### Helper CHANGELOG (`helper/CHANGELOG.md`)
Document:
- New types/interfaces
- Shared utility functions
- Configuration files
- Validation schemas
- Cross-workspace constants

### Best Practices
1. **Ask before updating** - Confirm if changes are complete or more work is coming
2. **Update CHANGELOGs after confirmation** when changes are finalized
3. **Group related changes** under the same date/section
4. **Be specific** - include file paths and function names
5. **Explain the why** - context helps future developers
6. **Note breaking changes** prominently
7. **Include migration guides** for breaking changes
8. **Keep entries concise** but informative
9. **Document test coverage** for new features

## Code Quality Standards

### SOLID Principles
- **Single Responsibility**: Each class/function has one reason to change
- **Open/Closed**: Open for extension, closed for modification
- **Liskov Substitution**: Subtypes must be substitutable for base types
- **Interface Segregation**: Clients shouldn't depend on interfaces they don't use
- **Dependency Inversion**: Depend on abstractions, not concretions

### DRY (Don't Repeat Yourself)
- Extract common logic into shared functions
- Use helper workspace for cross-workspace utilities
- Create reusable components and services

### KISS (Keep It Simple, Stupid)
- Write simple, readable code
- Avoid over-engineering
- Prefer clarity over cleverness

### Frontend Best Practices
- Use Atomic Design for component organization
- Implement proper loading and error states
- Use TypeScript strictly
- Follow accessibility standards (a11y)
- Optimize performance (lazy loading, code splitting)
- Use semantic HTML
- Implement proper SEO with Next.js metadata

### Backend Best Practices
- Clear separation: **Route → Domain → Persistency** (with Service for auxiliary operations)
- Validate input at route level (middleware or early in route handler)
- Business logic ONLY in domain layer
- Data access ONLY in persistency layer
- Use service layer for auxiliary operations (status checks, metrics, helpers)
- Proper error handling with try-catch
- Use transactions for multi-step operations in domain layer
- Implement proper logging
- Write comprehensive tests for each layer
- Document APIs with Swagger
- Use dependency injection where appropriate
- Never skip layers (e.g., Route → Domain, not Route → Persistency)
- Keep layers focused on their single responsibility

## Security Considerations

- **Authentication**: JWT tokens with HTTP-only cookies
- **Authorization**: Role-based access control (RBAC)
- **Environment Variables**: Never commit secrets (use `.env` files)
- **Input Validation**: Validate all user input with Zod schemas
- **SQL Injection**: Sequelize parameterized queries prevent SQL injection (never use raw queries without parameterization)
- **XSS Protection**: Sanitize user-generated content
- **CORS**: Properly configured for allowed origins
- **Rate Limiting**: Implement on sensitive endpoints
- **Session Management**: Automatic session expiration
- **Password Hashing**: Use bcrypt or argon2 for password hashing (never store plain text)
- **Database Migrations**: Review all migrations for security implications before running
- **Sequelize Security**: 
  - Use parameterized queries
  - Avoid `sequelize.query()` with string interpolation
  - Use model validations
  - Set proper `paranoid` mode for soft deletes when needed

## Common Patterns

### API Response Pattern
```typescript
import { ErrorCode, ERROR_MESSAGES } from '@helper/constants';

// Success response
res.status(200).json({
  success: true,
  data: result
})

// Error response
res.status(400).json({
  success: false,
  error: {
    code: ErrorCode.VALIDATION_ERROR,
    message: ERROR_MESSAGES[ErrorCode.VALIDATION_ERROR],
    details: validationErrors // Optional additional context
  }
})

// Custom error message (when needed)
res.status(404).json({
  success: false,
  error: {
    code: ErrorCode.NOT_FOUND,
    message: ERROR_MESSAGES[ErrorCode.NOT_FOUND],
    details: { resource: 'User', id: userId }
  }
})
```

### Module Architecture Pattern with Dependency Injection

#### Persistency Layer Pattern
```typescript
// user.persistency.interface.ts
export interface IUserPersistency {
  create(data: any): Promise<User>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findAll(options?: any): Promise<{ rows: User[], count: number }>;
  update(id: string, data: any): Promise<User | null>;
  delete(id: string): Promise<number>;
  findActive(limit?: number): Promise<User[]>;
  searchByName(query: string): Promise<User[]>;
}

// user.persistency.ts
import { User } from '@/database/models/user.model';
import { Op } from 'sequelize';
import { sequelize } from '@/database/connections';
import { IUserPersistency } from './user.persistency.interface';

export class UserPersistency implements IUserPersistency {
  async create(data: any): Promise<User> {
    return await User.create(data);
  }
  
  async findById(id: string): Promise<User | null> {
    return await User.findByPk(id);
  }
  
  async findByEmail(email: string): Promise<User | null> {
    return await User.findOne({ where: { email } });
  }
  
  async findAll(options?: any): Promise<{ rows: User[], count: number }> {
    return await User.findAndCountAll(options);
  }
  
  async update(id: string, data: any): Promise<User | null> {
    const [affectedCount, users] = await User.update(data, { 
      where: { id },
      returning: true 
    });
    return users[0] || null;
  }
  
  async delete(id: string): Promise<number> {
    return await User.destroy({ where: { id } });
  }

  async findActive(limit: number = 10): Promise<User[]> {
    return await User.findAll({
      where: { status: 'active' },
      limit,
      order: [['createdAt', 'DESC']]
    });
  }

  async searchByName(query: string): Promise<User[]> {
    return await User.findAll({
      where: {
        name: {
          [Op.iLike]: `%${query}%`
        }
      }
    });
  }

  // RPC Example: Complex aggregation optimized on database server
  async getUserStatisticsRPC(userId: string): Promise<any> {
    // For complex operations that should run on DB server
    // Can include business logic for optimization purposes
    const result = await sequelize.query(
      `
      SELECT 
        u.id,
        COUNT(o.id) as total_orders,
        SUM(o.total) as total_spent,
        AVG(o.total) as average_order,
        MAX(o.created_at) as last_order_date
      FROM users u
      LEFT JOIN orders o ON u.id = o.user_id
      WHERE u.id = :userId
      GROUP BY u.id
      `,
      {
        replacements: { userId },
        type: sequelize.QueryTypes.SELECT
      }
    );
    
    return result[0];
  }

  // RPC Example: Bulk operation with complex logic
  async bulkUpdateUserTiersRPC(): Promise<void> {
    // Complex business logic in stored procedure for performance
    await sequelize.query(
      `CALL update_user_tiers_based_on_activity()`,
      { type: sequelize.QueryTypes.RAW }
    );
  }
}
```

#### Domain Layer Pattern
```typescript
// user.domain.interface.ts
export interface IUserDomain {
  registerUser(data: RegisterUserDTO): Promise<User>;
  getUserById(id: string): Promise<SafeUser>;
  updateUserProfile(id: string, data: UpdateProfileDTO): Promise<User>;
  deleteUser(id: string): Promise<void>;
}

// user.domain.ts
import { IUserPersistency } from '../persistency/user.persistency.interface';
import { IUserDomain } from './user.domain.interface';
import { UserValidator } from './user.validator';
import { hashPassword } from '@helper/utils/crypto';

export class UserDomain implements IUserDomain {
  private validator: UserValidator;

  // Dependency Injection: Receive interface, not concrete class
  constructor(private userPersistency: IUserPersistency) {
    this.validator = new UserValidator();
  }

  async registerUser(data: RegisterUserDTO): Promise<User> {
    // Business validation
    this.validator.validateRegistration(data);
    
    // Business logic: Check if email exists
    const existingUser = await this.userPersistency.findByEmail(data.email);
    if (existingUser) {
      throw new Error('Email already registered');
    }

    // Business logic: Hash password
    const hashedPassword = await hashPassword(data.password);
    
    // Business logic: Set default role
    const userData = {
      ...data,
      password: hashedPassword,
      role: 'user',
      status: 'active'
    };

    // Persist data
    return await this.userPersistency.create(userData);
  }

  async getUserById(id: string): Promise<SafeUser> {
    const user = await this.userPersistency.findById(id);
    if (!user) {
      throw new Error('User not found');
    }
    
    // Business logic: Remove sensitive data
    const { password, ...safeUser } = user.toJSON();
    return safeUser;
  }

  async updateUserProfile(id: string, data: UpdateProfileDTO): Promise<User> {
    // Business validation
    this.validator.validateProfileUpdate(data);
    
    // Business logic: Check user exists
    const user = await this.userPersistency.findById(id);
    if (!user) {
      throw new Error('User not found');
    }

    // Business logic: Merge only allowed fields
    const allowedFields = ['name', 'avatar', 'bio'];
    const updateData = Object.keys(data)
      .filter(key => allowedFields.includes(key))
      .reduce((obj, key) => ({ ...obj, [key]: data[key] }), {});

    const updatedUser = await this.userPersistency.update(id, updateData);
    if (!updatedUser) {
      throw new Error('Failed to update user');
    }

    return updatedUser;
  }

  async deleteUser(id: string): Promise<void> {
    // Business logic: Check user exists
    const user = await this.userPersistency.findById(id);
    if (!user) {
      throw new Error('User not found');
    }

    // Business logic: Soft delete or hard delete based on rules
    await this.userPersistency.delete(id);
  }
}
```

#### Route Layer Pattern
```typescript
// user.route.ts
import { Router } from 'express';
import { IUserDomain } from '../domain/user.domain.interface';
import { UserDomain } from '../domain/user.domain';
import { UserPersistency } from '../persistency/user.persistency';
import { authMiddleware } from '@/middlewares/auth.middleware';
import { ErrorCode, ERROR_MESSAGES } from '@helper/constants';

const router = Router();

// Dependency Injection: Create instances and inject dependencies
const userPersistency = new UserPersistency();
const userDomain: IUserDomain = new UserDomain(userPersistency);

// Public route
router.post('/register', async (req, res) => {
  try {
    const user = await userDomain.registerUser(req.body);
    res.status(201).json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: {
        code: ErrorCode.VALIDATION_ERROR,
        message: ERROR_MESSAGES[ErrorCode.VALIDATION_ERROR],
        details: error.message
      }
    });
  }
});

// Protected route
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const user = await userDomain.getUserById(req.params.id);
    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      error: {
        code: ErrorCode.NOT_FOUND,
        message: ERROR_MESSAGES[ErrorCode.NOT_FOUND],
        details: { resource: 'User', id: req.params.id }
      }
    });
  }
});

// Update profile
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const user = await userDomain.updateUserProfile(req.params.id, req.body);
    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: {
        code: ErrorCode.VALIDATION_ERROR,
        message: ERROR_MESSAGES[ErrorCode.VALIDATION_ERROR],
        details: error.message
      }
    });
  }
});

// Delete user
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    await userDomain.deleteUser(req.params.id);
    res.status(200).json({
      success: true,
      data: { message: 'User deleted successfully' }
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      error: {
        code: ErrorCode.NOT_FOUND,
        message: ERROR_MESSAGES[ErrorCode.NOT_FOUND],
        details: error.message
      }
    });
  }
});

export default router;
```

#### Service Layer Pattern
```typescript
// user-status.service.ts
// Auxiliary service for status checks and monitoring
export class UserStatusService {
  async getModuleStatus() {
    // Check if user module is operational
    return {
      module: 'user',
      status: 'operational',
      lastCheck: new Date(),
      metrics: await this.getMetrics()
    };
  }

  async getMetrics() {
    // Get statistics about users (not part of main data flow)
    const totalUsers = await User.count();
    const activeUsers = await User.count({ where: { status: 'active' } });
    const recentSignups = await User.count({
      where: {
        createdAt: {
          [Op.gte]: new Date(Date.now() - 24 * 60 * 60 * 1000)
        }
      }
    });

    return {
      total: totalUsers,
      active: activeUsers,
      recentSignups
    };
  }

  async healthCheck(): Promise<boolean> {
    // Health check for user module
    try {
      await User.findOne();
      return true;
    } catch (error) {
      return false;
    }
  }
}

// user-helper.service.ts
// Auxiliary utilities that don't fit main flow
export class UserHelperService {
  generateUsername(email: string): string {
    // Utility to generate username from email
    return email.split('@')[0];
  }

  formatUserDisplayName(user: User): string {
    // Format display name for UI
    return user.name || this.generateUsername(user.email);
  }

  async getUserStatistics(userId: string) {
    // Get user-specific statistics (analytics, not core data)
    // This is auxiliary information, not part of CRUD flow
    return {
      activityCount: await this.countUserActivity(userId),
      lastActiveDate: await this.getLastActiveDate(userId),
      // Add domain-specific metrics here
    };
  }

  private async countUserActivity(userId: string): Promise<number> {
    // Implementation based on your domain...
    return 0;
  }

  private async getLastActiveDate(userId: string): Promise<Date | null> {
    // Implementation based on your domain...
    return null;
  }
}
```

### Complete Module Example (Auth Module with Dependency Injection)

```typescript
// auth/persistency/auth.persistency.interface.ts
export interface IAuthPersistency {
  findByEmail(email: string): Promise<User | null>;
  updateLastLogin(userId: string): Promise<void>;
}

// auth/persistency/auth.persistency.ts
import { User } from '@/database/models/user.model';
import { IAuthPersistency } from './auth.persistency.interface';

export class AuthPersistency implements IAuthPersistency {
  async findByEmail(email: string): Promise<User | null> {
    return await User.findOne({ where: { email } });
  }

  async updateLastLogin(userId: string): Promise<void> {
    await User.update(
      { lastLoginAt: new Date() },
      { where: { id: userId } }
    );
  }
}

// auth/domain/auth.domain.interface.ts
export interface IAuthDomain {
  login(credentials: LoginDTO): Promise<LoginResult>;
  logout(userId: string): Promise<void>;
  refreshToken(oldToken: string): Promise<string>;
}

// auth/domain/auth.domain.ts
import { IAuthPersistency } from '../persistency/auth.persistency.interface';
import { IAuthDomain } from './auth.domain.interface';
import { comparePassword } from '@helper/utils/crypto';
import { generateToken } from '@helper/utils/jwt';

export class AuthDomain implements IAuthDomain {
  // Dependency Injection: Receive interface, not concrete class
  constructor(private authPersistency: IAuthPersistency) {}

  async login(credentials: LoginDTO): Promise<LoginResult> {
    // Business validation
    if (!credentials.email || !credentials.password) {
      throw new Error('Email and password are required');
    }

    // Get user from database
    const user = await this.authPersistency.findByEmail(credentials.email);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Business logic: Verify password
    const isValidPassword = await comparePassword(
      credentials.password,
      user.password
    );
    if (!isValidPassword) {
      throw new Error('Invalid credentials');
    }

    // Business logic: Check if user is active
    if (user.status !== 'active') {
      throw new Error('Account is not active');
    }

    // Business logic: Generate JWT token
    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role
    });

    // Business logic: Update last login
    await this.authPersistency.updateLastLogin(user.id);

    // Return safe user data (no password)
    const { password, ...safeUser } = user.toJSON();

    return {
      token,
      user: safeUser
    };
  }

  async logout(userId: string): Promise<void> {
    // Business logic for logout (e.g., invalidate sessions)
    // Implementation depends on session management strategy
  }

  async refreshToken(oldToken: string): Promise<string> {
    // Business logic for token refresh
    // Verify old token, generate new one
    return 'new-token';
  }
}

// auth/route/auth.route.ts
import { Router } from 'express';
import { IAuthDomain } from '../domain/auth.domain.interface';
import { AuthDomain } from '../domain/auth.domain';
import { AuthPersistency } from '../persistency/auth.persistency';
import { ErrorCode, ERROR_MESSAGES } from '@helper/constants';

const router = Router();

// Dependency Injection: Create instances and inject dependencies
const authPersistency = new AuthPersistency();
const authDomain: IAuthDomain = new AuthDomain(authPersistency);

router.post('/login', async (req, res) => {
  try {
    const { token, user } = await authDomain.login(req.body);
    
    // Set HTTP-only cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 3600000 // 1 hour
    });

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      error: {
        code: ErrorCode.UNAUTHORIZED,
        message: ERROR_MESSAGES[ErrorCode.UNAUTHORIZED],
        details: error.message
      }
    });
  }
});

router.post('/logout', async (req, res) => {
  try {
    await authDomain.logout(req.user.id);
    
    res.clearCookie('token');
    res.status(200).json({
      success: true,
      data: { message: 'Logged out successfully' }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: {
        code: ErrorCode.INTERNAL_ERROR,
        message: ERROR_MESSAGES[ErrorCode.INTERNAL_ERROR],
        details: error.message
      }
    });
  }
});

export default router;

// auth/service/auth-status.service.ts
export class AuthStatusService {
  async getActiveSessionsCount(): Promise<number> {
    // Get count of active sessions (not part of login flow)
    // This is for monitoring/statistics
    return 0; // Implementation depends on session storage
  }

  async getFailedLoginAttempts(email: string): Promise<number> {
    // Track failed attempts for security monitoring
    return 0; // Implementation...
  }
}
```

### Layer Communication Rules

**Dependency Flow (with Interfaces)**:
1. **Route → IDomain**: Routes depend on Domain interface, not implementation
2. **Domain → IPersistency**: Domain depends on Persistency interface, not implementation
3. **Domain → Service**: Domain MAY use Service for auxiliary operations (optional)
4. **Service → IPersistency**: Service CAN access Persistency interface for auxiliary data

**Dependency Injection Pattern**:
```typescript
// Each layer receives interfaces (abstractions) as dependencies

Route:
  - Depends on: IDomain (interface)
  - Creates: Domain instance with injected dependencies

Domain:
  - Implements: IDomain (interface)
  - Depends on: IPersistency (interface)
  - Creates: Nothing (receives dependencies)

Persistency:
  - Implements: IPersistency (interface)
  - Depends on: Database models
  - Creates: Nothing (receives dependencies if needed)
```

**NEVER**:
- ❌ Route → Persistency (skip Domain)
- ❌ Route → Concrete Domain class (use IDomain interface)
- ❌ Domain → Concrete Persistency class (use IPersistency interface)
- ❌ Persistency → Domain (circular dependency)
- ❌ Business logic in Route or Persistency layers (except RPC optimization)

**ALWAYS**:
- ✅ Define interfaces for Domain and Persistency layers
- ✅ Depend on interfaces, not concrete implementations
- ✅ Inject dependencies through constructor
- ✅ Keep layers focused on their single responsibility
- ✅ Follow SOLID principles throughout the architecture

### Frontend Component Pattern (Atomic Design)
```typescript
// atoms/Button.tsx - Basic building block
export const Button = ({ children, ...props }) => {
  return <button {...props}>{children}</button>
}

// molecules/SearchBar.tsx - Combination of atoms
export const SearchBar = () => {
  return (
    <div>
      <Input />
      <Button>Search</Button>
    </div>
  )
}

// organisms/UserDashboard.tsx - Complex component
export const UserDashboard = () => {
  return (
    <div>
      <Header />
      <SearchBar />
      <UserList />
    </div>
  )
}
```

## Git Configuration

### .gitignore
**CRITICAL**: Properly configure `.gitignore` to exclude unnecessary files and sensitive data from the repository.

The project uses a root `.gitignore` that covers all workspaces. Essential items to ignore:

#### Node Modules & Dependencies
```
node_modules/
.pnpm-store/
*.log
npm-debug.log*
pnpm-debug.log*
```

#### Environment Variables & Secrets
```
.env
.env.local
.env.development.local
.env.test.local
.env.production.local
*.pem
*.key
```

#### Build Outputs
```
dist/
build/
.next/
out/
*.tsbuildinfo
```

#### IDE & OS Files
```
# VS Code / Cursor
.vscode/
.vscode-test/
*.code-workspace

# JetBrains IDEs (WebStorm, IntelliJ, etc.)
.idea/
*.iml
*.iws
*.ipr

# Eclipse
.project
.classpath
.settings/
.buildpath

# Qt Creator
.qtcreator/
CMakeLists.txt.user*
*.autosave

# Vim / Neovim
*.swp
*.swo
*~
.vim/
.netrwhist

# Sublime Text
*.sublime-workspace
*.sublime-project

# Emacs
*~
\#*\#
.#*

# Other
.history/
.c9/
*.launch

# OS Files
.DS_Store
.DS_Store?
._*
.Spotlight-V100
.Trashes
ehthumbs.db
Thumbs.db
Desktop.ini
```

#### Test Coverage
```
coverage/
.nyc_output/
*.lcov
```

#### Logs
```
logs/
*.log
npm-debug.log*
pnpm-debug.log*
yarn-debug.log*
yarn-error.log*
```

#### Temporary Files
```
tmp/
temp/
*.tmp
.cache/
```

### What MUST Be Committed
✅ **Source Code**: All `.ts`, `.tsx`, `.js`, `.jsx` files
✅ **Configuration**: `package.json`, `tsconfig.json`, `eslint.config.js`, etc.
✅ **Migrations**: All database migration files in `api/src/database/migrations/`
✅ **Documentation**: `README.md`, `CHANGELOG.md`, `CLAUDE.md`
✅ **CI/CD**: `.github/workflows/` files
✅ **Environment Templates**: `.env.example` (without real values)
✅ **Public Assets**: Images, fonts, and static files needed for the app
✅ **Test Files**: All `*.test.ts` and `*.spec.ts` files

### What MUST NOT Be Committed
❌ **node_modules/**: Dependencies (installed via pnpm install)
❌ **.env files**: Contains secrets and API keys
❌ **Build outputs**: `dist/`, `.next/`, `build/`
❌ **Coverage reports**: Generated by tests
❌ **IDE settings**: Personal editor configurations
❌ **Logs**: Runtime log files
❌ **OS files**: `.DS_Store`, `Thumbs.db`
❌ **Temporary files**: Cache, tmp folders

### Environment Variables Template
Always maintain a `.env.example` file with dummy values:

```bash
# .env.example

# Database (Local or Deployed PostgreSQL)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=your_app_dev
DB_NAME_TEST=your_app_test
DB_USERNAME=postgres
DB_PASSWORD=your_password_here
DB_SSL=false

# Alternative: Full Database URL (for deployed databases)
# DATABASE_URL=postgresql://user:password@host:port/database

# Authentication
JWT_SECRET=your_jwt_secret_here
SESSION_DURATION=10800000

# API
API_PORT=3000
NODE_ENV=development
LOG_LEVEL=debug

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### Pre-commit Checklist
Before committing, **ALWAYS** run the following:
1. ✅ **Format code**: `pnpm run format` - Ensures consistent code style
2. ✅ **Run tests**: `pnpm run test` - Ensures nothing is broken
3. ✅ **Run linter**: `pnpm run lint` - Catches potential errors
4. ✅ No `.env` files are staged
5. ✅ No `node_modules/` are included
6. ✅ Build outputs are ignored
7. ✅ Only necessary files are staged
8. ✅ Sensitive data is not exposed

### Automated Pre-commit Hooks (Recommended)

Use **Husky** and **lint-staged** to automate these checks:

```json
// package.json
{
  "lint-staged": {
    "*.{ts,tsx,js,jsx}": [
      "eslint --fix",
      "prettier --write"
    ]
  },
  "husky": {
    "hooks": {
      "pre-commit": "lint-staged && pnpm run test"
    }
  }
}
```

This ensures:
- Code is automatically formatted before commit
- Linter fixes are applied
- Tests run before allowing commit
- Prevents broken code from being committed

## IDE Configuration

### Supported IDEs
The project is IDE-agnostic and can be developed with any editor. Common choices include:
- **VS Code** (Visual Studio Code)
- **Cursor** (AI-powered VS Code fork)
- **WebStorm** / **IntelliJ IDEA** (JetBrains)
- **Eclipse** with TypeScript plugins
- **Qt Creator** with Language Server Protocol
- **Vim** / **Neovim** with TypeScript LSP
- **Sublime Text** with TypeScript plugins
- **Any editor** with TypeScript/ESLint support

### IDE-Specific Files to Ignore

Each developer may use different IDEs. The `.gitignore` should exclude all IDE-specific configuration:

```
# IDEs and Editors
.vscode/
.idea/
*.swp
*.swo
*~
.project
.classpath
.settings/
.c9/
*.launch
.buildpath
*.sublime-workspace
*.sublime-project
.history/
.vscode-test/
.qtcreator/
CMakeLists.txt.user*
```

### Recommended IDE Setup (Optional)

While IDE configuration is personal, here are some recommended extensions/plugins:

#### VS Code / Cursor
```json
// .vscode/extensions.json (optional, not committed)
{
  "recommendations": [
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "bradlc.vscode-tailwindcss",
    "prisma.prisma",
    "ms-vscode.vscode-typescript-next"
  ]
}
```

#### WebStorm / IntelliJ
- TypeScript plugin (built-in)
- ESLint plugin (built-in)
- Prettier plugin
- Tailwind CSS IntelliSense

#### Eclipse
- Wild Web Developer (for TypeScript)
- ESLint Eclipse Plugin
- EditorConfig Eclipse Plugin

### TypeScript Language Server

All modern IDEs support TypeScript through the Language Server Protocol (LSP):
- Automatic type checking
- IntelliSense / autocompletion
- Go to definition
- Find references
- Refactoring support

### Path Alias Resolution in IDE

Ensure your IDE recognizes the path aliases defined in `tsconfig.json`:

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"],
      "@helper/*": ["../helper/*"]
    }
  }
}
```

Most modern IDEs automatically resolve these paths for:
- Jump to definition
- Import suggestions
- Refactoring

### ESLint and Prettier Integration

Configure your IDE to:
1. ✅ Use project's ESLint configuration
2. ✅ Use project's Prettier configuration
3. ✅ Format on save (optional but recommended)
4. ✅ Show inline errors and warnings

### Debugging Configuration

#### VS Code / Cursor
Create `.vscode/launch.json` (gitignored):
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Debug API",
      "program": "${workspaceFolder}/api/src/index.ts",
      "preLaunchTask": "npm: api",
      "outFiles": ["${workspaceFolder}/api/dist/**/*.js"]
    }
  ]
}
```

### Important Notes

1. **No IDE configs in repo**: All IDE-specific files are gitignored
2. **Team flexibility**: Each developer uses their preferred editor
3. **Consistent code style**: Enforced by ESLint and Prettier, not IDE
4. **TypeScript**: Main source of truth for types and intellisense
5. **Documentation**: Should be IDE-agnostic

## Application Initialization

### Startup Sequence

**Location**: `src/index.ts`

```typescript
import express from 'express';
import cors from 'cors';
import { envs, validateEnvs } from './config/envs';
import { logger } from './config/logger';
import { registerServices } from './core/register-services';
import { initializeDatabase } from './database/connections';
import { errorHandler } from './middlewares/error-handler.middleware';
import { requestContextMiddleware } from './middlewares/request-context.middleware';
import { morganMiddleware } from './middlewares/morgan.middleware';
import { apiLimiter } from './middlewares/rate-limit.middleware';

// Import routes
import healthRoutes from './routes/health.route';
import userRoutes from './modules/user/route/user.route';
import authRoutes from './modules/auth/route/auth.route';

// Import workers
import './workers';

const app = express();

/**
 * Initialize application
 */
async function initializeApp() {
  try {
    // 1. Validate environment variables
    logger.info('Validating environment variables...');
    validateEnvs();
    
    // 2. Initialize database connection
    logger.info('Connecting to database...');
    await initializeDatabase();
    logger.info('Database connected successfully');
    
    // 3. Register services in DI container
    logger.info('Registering services...');
    registerServices();
    logger.info('Services registered successfully');
    
    // 4. Configure middleware (ORDER MATTERS!)
    
    // Request context (must be first to track all requests)
    app.use(requestContextMiddleware);
    
    // HTTP request logging
    app.use(morganMiddleware);
    
    // CORS
    app.use(cors({
      origin: envs.CORS_ORIGINS,
      credentials: true
    }));
    
    // Body parsing
    app.use(express.json({ limit: '10mb' }));
    app.use(express.urlencoded({ extended: true, limit: '10mb' }));
    
    // Rate limiting (before routes)
    app.use('/api', apiLimiter);
    
    // 5. Register routes
    app.use('/api', healthRoutes);
    app.use('/api/auth', authRoutes);
    app.use('/api/users', userRoutes);
    // Add more routes here
    
    // 6. Error handling (must be last!)
    app.use(errorHandler);
    
    // 7. Start server
    const server = app.listen(envs.PORT, () => {
      logger.info(`Server started successfully`, {
        port: envs.PORT,
        environment: envs.NODE_ENV,
        nodeVersion: process.version
      });
    });
    
    // 8. Graceful shutdown
    setupGracefulShutdown(server);
    
  } catch (error) {
    logger.error('Failed to initialize application', { error });
    process.exit(1);
  }
}

/**
 * Setup graceful shutdown handlers
 */
function setupGracefulShutdown(server: any) {
  const shutdown = async (signal: string) => {
    logger.info(`${signal} received, starting graceful shutdown...`);
    
    // Stop accepting new connections
    server.close(async () => {
      logger.info('HTTP server closed');
      
      try {
        // Close database connections
        await sequelize.close();
        logger.info('Database connections closed');
        
        // Destroy cache service
        cacheService.destroy();
        logger.info('Cache service destroyed');
        
        // Destroy queue service
        queueService.destroy();
        logger.info('Queue service destroyed');
        
        logger.info('Graceful shutdown completed');
        process.exit(0);
      } catch (error) {
        logger.error('Error during graceful shutdown', { error });
        process.exit(1);
      }
    });
    
    // Force shutdown after 30 seconds
    setTimeout(() => {
      logger.error('Forced shutdown after timeout');
      process.exit(1);
    }, 30000);
  };
  
  // Listen for termination signals
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
  
  // Handle uncaught errors
  process.on('uncaughtException', (error) => {
    logger.error('Uncaught Exception', { error });
    process.exit(1);
  });
  
  process.on('unhandledRejection', (reason, promise) => {
    logger.error('Unhandled Rejection', { reason, promise });
    process.exit(1);
  });
}

// Start the application
initializeApp();
```

### Environment Configuration

**Add to `envs.ts`**:
```typescript
export const envs = {
  // ... existing config
  
  // CORS
  CORS_ORIGINS: getEnv('CORS_ORIGINS', 'http://localhost:3000,http://localhost:3001')
    .split(',')
    .map(origin => origin.trim()),
  
  // Server
  PORT: getNumericEnv('API_PORT', 3000),
  
  // Limits
  REQUEST_SIZE_LIMIT: getEnv('REQUEST_SIZE_LIMIT', '10mb')
} as const;
```

### Middleware Order (CRITICAL)

The order of middleware is **extremely important**:

1. **Request Context** - Track requests from the start
2. **Morgan** - Log all HTTP requests
3. **CORS** - Handle cross-origin requests
4. **Body Parsers** - Parse request bodies
5. **Rate Limiting** - Apply rate limits
6. **Routes** - Application routes
7. **Error Handler** - Catch all errors (MUST BE LAST)

❌ **Common Mistakes**:
- Putting error handler before routes
- Rate limiting after routes
- Not having request context first

## Performance Optimization

### Database Query Optimization

**Use Indexes**:
```javascript
// In migrations
await queryInterface.addIndex('users', ['email'], {
  unique: true,
  name: 'users_email_unique_idx'
});

await queryInterface.addIndex('users', ['created_at'], {
  name: 'users_created_at_idx'
});

// Composite index
await queryInterface.addIndex('orders', ['user_id', 'status'], {
  name: 'orders_user_status_idx'
});
```

**Eager Loading** (avoid N+1 queries):
```typescript
// ❌ Bad - N+1 query problem
const users = await User.findAll();
for (const user of users) {
  const orders = await user.getOrders(); // N queries!
}

// ✅ Good - Single query with JOIN
const users = await User.findAll({
  include: [{ model: Order, as: 'orders' }]
});
```

**Select Only Needed Fields**:
```typescript
// ❌ Bad - Fetches all columns
const users = await User.findAll();

// ✅ Good - Only needed columns
const users = await User.findAll({
  attributes: ['id', 'email', 'name']
});

// Exclude specific columns
const users = await User.findAll({
  attributes: { exclude: ['password', 'deletedAt'] }
});
```

**Use Pagination**:
```typescript
async listUsers(page: number = 1, limit: number = 10) {
  const offset = (page - 1) * limit;
  
  const { rows, count } = await User.findAndCountAll({
    limit,
    offset,
    order: [['createdAt', 'DESC']]
  });
  
  return {
    data: rows,
    meta: {
      total: count,
      page,
      limit,
      hasMore: count > page * limit
    }
  };
}
```

### Caching Strategy

**Cache Read-Heavy Data**:
```typescript
// Cache user profiles (read often, change rarely)
@Cacheable(600) // 10 minutes
async getUserProfile(userId: string) {
  return await this.userPersistency.findById(userId);
}

// Cache configuration data (read often, change never)
@Cacheable(3600) // 1 hour
async getAppConfig() {
  return await this.configPersistency.getConfig();
}

// Don't cache frequently changing data
async getUserBalance(userId: string) {
  // No cache - changes frequently
  return await this.userPersistency.getBalance(userId);
}
```

**Invalidate Cache on Updates**:
```typescript
async updateUserProfile(userId: string, data: UpdateUserDto) {
  const user = await this.userPersistency.update(userId, data);
  
  // Invalidate affected caches
  await cacheService.invalidatePattern(`*:getUserProfile:*${userId}*`);
  await cacheService.invalidatePattern(`*:listUsers:*`);
  
  return user;
}
```

### Background Processing

**Offload Heavy Operations**:
```typescript
// ❌ Bad - Blocks response
async registerUser(data: RegisterUserDto) {
  const user = await this.userPersistency.create(data);
  
  // This can take seconds!
  await emailService.send(user.email, 'Welcome!', welcomeTemplate);
  await analyticsService.trackSignup(user.id);
  await crm.syncUser(user);
  
  return user;
}

// ✅ Good - Returns immediately
async registerUser(data: RegisterUserDto) {
  const user = await this.userPersistency.create(data);
  
  // Queue background jobs
  await queueService.addJob(QueueName.EMAIL, 'welcome-email', { userId: user.id });
  await queueService.addJob(QueueName.ANALYTICS, 'track-signup', { userId: user.id });
  await queueService.addJob(QueueName.CRM, 'sync-user', { userId: user.id });
  
  return user; // Returns immediately
}
```

## Security Best Practices

### Input Validation

**Always Validate with DTOs**:
```typescript
// ✅ All routes use DTO validation
router.post('/users', 
  validateDto(CreateUserDtoSchema),
  async (req, res, next) => {
    // req.body is validated and type-safe
  }
);
```

### SQL Injection Prevention

**Use Parameterized Queries**:
```typescript
// ✅ Good - Sequelize handles parameterization
await User.findOne({ where: { email: userEmail } });

// ✅ Good - Manual query with replacements
await sequelize.query(
  'SELECT * FROM users WHERE email = :email',
  { replacements: { email: userEmail } }
);

// ❌ Bad - String concatenation
await sequelize.query(`SELECT * FROM users WHERE email = '${userEmail}'`);
```

### Password Security

```typescript
import bcrypt from 'bcryptjs';

// Hash password before storing
async hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
}

// Compare passwords
async comparePassword(plain: string, hashed: string): Promise<boolean> {
  return await bcrypt.compare(plain, hashed);
}
```

### JWT Security

```typescript
import jwt from 'jsonwebtoken';

// Generate token with expiration
function generateToken(payload: any): string {
  return jwt.sign(payload, envs.JWT.SECRET, {
    expiresIn: envs.JWT.EXPIRES_IN,
    issuer: 'your-app-name'
  });
}

// Verify token
function verifyToken(token: string): any {
  try {
    return jwt.verify(token, envs.JWT.SECRET);
  } catch (error) {
    throw new UnauthorizedError('Invalid token');
  }
}
```

### CORS Configuration

```typescript
// Proper CORS setup
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || envs.CORS_ORIGINS.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true, // Allow cookies
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID']
}));
```

### Rate Limiting by User

```typescript
// Rate limit per user ID instead of IP
const userRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  keyGenerator: (req) => req.user?.id || req.ip,
  skip: (req) => !req.user // Skip for unauthenticated requests
});

router.post('/expensive-operation',
  authMiddleware,
  userRateLimiter,
  async (req, res, next) => {
    // ...
  }
);
```

## Monitoring and Observability

### Metrics to Track

**Application Metrics**:
```typescript
// Track in health endpoint or separate metrics endpoint
{
  uptime: process.uptime(),
  memory: {
    rss: process.memoryUsage().rss / 1024 / 1024, // MB
    heapUsed: process.memoryUsage().heapUsed / 1024 / 1024,
    heapTotal: process.memoryUsage().heapTotal / 1024 / 1024
  },
  cpu: process.cpuUsage(),
  eventLoop: {
    delay: 0, // Measure with perf_hooks
    utilization: 0
  }
}
```

**Business Metrics**:
```typescript
// Log important business events
logger.info('User registered', { 
  userId: user.id,
  source: 'web',
  timestamp: new Date()
});

logger.info('Payment processed', {
  orderId: order.id,
  amount: order.total,
  userId: user.id,
  timestamp: new Date()
});
```

**Error Tracking**:
```typescript
// Log all errors with context
logger.error('Payment failed', {
  error: error.message,
  stack: error.stack,
  userId: user.id,
  orderId: order.id,
  amount: order.total,
  requestId: getRequestId()
});
```

### Log Levels

**Use Appropriate Levels**:
- `error`: Something failed, requires attention
- `warn`: Something unexpected, but handled
- `info`: Important business events
- `debug`: Detailed diagnostic information
- `verbose`: Very detailed information

```typescript
logger.error('Database connection failed', { error });
logger.warn('Cache miss', { key });
logger.info('User logged in', { userId });
logger.debug('Query executed', { sql, duration });
```

### Alerting Strategy

**Set up alerts for**:
- Error rate > 5%
- Response time > 1s (p95)
- Memory usage > 80%
- CPU usage > 80%
- Database connection failures
- High number of 5xx responses
- Rate limit exceeded frequently

## Troubleshooting

### Common Issues

1. **Path alias not working**: Check `tsconfig.json` paths configuration
2. **CORS errors**: Verify CORS configuration in `api/src/index.ts`
3. **Database connection issues**: 
   - Check PostgreSQL is running: `pg_isready` or `sudo service postgresql status`
   - Verify credentials in `.env` file
   - Test connection: `psql -h localhost -U postgres -d your_database`
   - Check Sequelize connection logs
4. **Migration errors**: 
   - Ensure database exists before running migrations
   - Check migration order and dependencies
   - Rollback and rerun if needed: `npx sequelize-cli db:migrate:undo`
5. **Test failures**: Run `pnpm run test:watch` to debug
6. **Build errors**: Clear cache with `pnpm clean` and rebuild
7. **Sequelize model sync issues**: Never use `sync()` in production, always use migrations
8. **Foreign key constraint errors**: Check model associations and migration order

### Debug Mode
- **Backend**: Set `LOG_LEVEL=debug` in `.env`
- **Frontend**: Use React DevTools and Next.js debug mode
- **Database**: Enable Sequelize query logging with `logging: console.log` in database config

## Production Deployment

### Pre-deployment Checklist

**Code Quality**:
- ✅ All tests passing (`pnpm run test`)
- ✅ Linting passes (`pnpm run lint`)
- ✅ Code formatted (`pnpm run format`)
- ✅ Test coverage > 80%
- ✅ No console.log statements (use logger)
- ✅ No TODO/FIXME comments in critical paths

**Security**:
- ✅ All environment variables set
- ✅ JWT_SECRET is strong and unique
- ✅ HEALTH_CHECK_TOKEN is set
- ✅ Database credentials secured
- ✅ CORS origins configured correctly
- ✅ Rate limiting enabled
- ✅ HTTPS enforced in production

**Database**:
- ✅ Migrations run successfully
- ✅ Database backup taken
- ✅ Rollback plan prepared
- ✅ Indexes created for performance
- ✅ Connection pool configured

**Monitoring**:
- ✅ Logger configured for production
- ✅ Error tracking setup
- ✅ Health checks accessible
- ✅ Alerts configured
- ✅ Metrics collection ready

### Environment Variables for Production

```bash
# Environment
NODE_ENV=production

# API
API_PORT=3000
API_URL=https://api.yourdomain.com

# Database
DB_HOST=your-db-host.com
DB_PORT=5432
DB_NAME=production_db
DB_USERNAME=prod_user
DB_PASSWORD=strong-password-here
DB_SSL=true

# Authentication
JWT_SECRET=very-strong-secret-minimum-32-characters
JWT_EXPIRES_IN=1h
SESSION_SECRET=another-strong-secret
SESSION_DURATION=10800000

# Security
HEALTH_CHECK_TOKEN=secure-token-for-health-checks
CORS_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

# Logging
LOG_LEVEL=info

# Limits
REQUEST_SIZE_LIMIT=10mb
```

### Build and Deployment

**Build Commands**:
```bash
# Build API
cd api
pnpm run build

# Build Web
cd web
pnpm run build
```

### Deployment with PM2

**ecosystem.config.js**:
```javascript
module.exports = {
  apps: [{
    name: 'api',
    script: './dist/index.js',
    cwd: './api',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production'
    },
    error_file: './logs/pm2-error.log',
    out_file: './logs/pm2-out.log',
    max_memory_restart: '500M',
    autorestart: true
  }]
};
```

### Docker Deployment

**Dockerfile**:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json pnpm-lock.yaml ./
RUN corepack enable && pnpm install --prod
COPY . .
RUN pnpm run build
EXPOSE 3000
HEALTHCHECK --interval=30s CMD node -e "require('http').get('http://localhost:3000/api/health/live')"
CMD ["node", "dist/index.js"]
```

### Database Migrations in Production

```bash
# Backup first!
pg_dump -h $DB_HOST -U $DB_USERNAME -d $DB_NAME > backup_$(date +%Y%m%d).sql

# Run migrations
npx sequelize-cli db:migrate --env production

# Rollback if needed
npx sequelize-cli db:migrate:undo --env production
```

## Additional Resources

- **Next.js Docs**: https://nextjs.org/docs
- **Express.js Docs**: https://expressjs.com/
- **Sequelize Docs**: https://sequelize.org/docs/v6/
- **PostgreSQL Docs**: https://www.postgresql.org/docs/
- **shadcn/ui**: https://ui.shadcn.com/
- **TanStack Query**: https://tanstack.com/query/latest
- **Atomic Design**: https://bradfrost.com/blog/post/atomic-web-design/
- **Swagger/OpenAPI**: https://swagger.io/docs/
