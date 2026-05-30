-- =====================================================
-- MEDIFEAST - Base de datos PostgreSQL
-- =====================================================

-- Eliminar tablas si existen (para reset)
DROP TABLE IF EXISTS shopping_list_items CASCADE;
DROP TABLE IF EXISTS shopping_lists CASCADE;
DROP TABLE IF EXISTS weekly_menus CASCADE;
DROP TABLE IF EXISTS user_favorites CASCADE;
DROP TABLE IF EXISTS user_forms CASCADE;
DROP TABLE IF EXISTS recipes CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- =====================================================
-- TABLA: users
-- =====================================================
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- TABLA: user_forms (formulario de salud)
-- =====================================================
CREATE TABLE user_forms (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    edad INTEGER NOT NULL CHECK (edad > 0 AND edad < 150),
    peso DECIMAL(5,2) NOT NULL CHECK (peso > 0 AND peso < 500),
    altura INTEGER NOT NULL CHECK (altura > 0 AND altura < 300),
    genero VARCHAR(20) NOT NULL CHECK (genero IN ('femenino', 'masculino', 'otro')),
    enfermedad VARCHAR(30) NOT NULL CHECK (enfermedad IN ('diabetes', 'hipertension', 'renal', 'ninguna')),
    actividad_fisica VARCHAR(20) NOT NULL CHECK (actividad_fisica IN ('sedentario', 'moderado', 'intenso')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id)
);

-- =====================================================
-- TABLA: recipes
-- =====================================================
CREATE TABLE recipes (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL,
    descripcion TEXT,
    categoria VARCHAR(20) NOT NULL CHECK (categoria IN ('desayuno', 'almuerzo', 'cena', 'snack')),
    condicion VARCHAR(30) CHECK (condicion IN ('diabetes', 'hipertension', 'renal', 'ninguna', 'general')),
    tipo_dieta VARCHAR(20) CHECK (tipo_dieta IN ('vegana', 'vegetariana', 'omnivora')),
    imagen_url TEXT,
    instrucciones TEXT,
    ingredientes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- TABLA: user_favorites (recetas favoritas)
-- =====================================================
CREATE TABLE user_favorites (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    recipe_id INTEGER NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, recipe_id)
);

-- =====================================================
-- TABLA: meal_tracking (registro de cumplimiento de comidas)
-- =====================================================
CREATE TABLE meal_tracking (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    recipe_id INTEGER NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
    meal_type VARCHAR(20) NOT NULL CHECK (meal_type IN ('breakfast', 'lunch', 'dinner', 'snack')),
    tracking_date DATE NOT NULL,
    tracking_time TIME NOT NULL DEFAULT CURRENT_TIME,
    status VARCHAR(20) NOT NULL CHECK (status IN ('completed', 'partial', 'skipped')),
    percentage INTEGER CHECK (percentage >= 0 AND percentage <= 100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- TABLA: symptom_logs (registro de malestares después de comer)
-- =====================================================
CREATE TABLE symptom_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    meal_tracking_id INTEGER REFERENCES meal_tracking(id) ON DELETE CASCADE,
    recipe_id INTEGER NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
    symptom VARCHAR(30) NOT NULL CHECK (symptom IN ('inflamacion', 'dolor_abdominal', 'nauseas', 'sueno', 'ansiedad', 'acidez', 'dolor_cabeza', 'ninguno')),
    intensity INTEGER CHECK (intensity >= 1 AND intensity <= 5),
    time_after_eating VARCHAR(20) CHECK (time_after_eating IN ('inmediato', '30min', '1hora', '2horas', 'mas_2horas')),
    notes TEXT,
    tracking_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- TABLA: weekly_menus (menú semanal personalizado)
-- =====================================================
CREATE TABLE weekly_menus (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    week_start DATE NOT NULL,
    day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
    meal_type VARCHAR(20) NOT NULL CHECK (meal_type IN ('breakfast', 'lunch', 'dinner', 'snack')),
    recipe_id INTEGER NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
    served BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, week_start, day_of_week, meal_type)
);

-- =====================================================
-- TABLA: shopping_lists (lista de compras semanal)
-- =====================================================
CREATE TABLE shopping_lists (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    week_start DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, week_start)
);

-- =====================================================
-- TABLA: shopping_list_items (ingredientes de la lista)
-- =====================================================
CREATE TABLE shopping_list_items (
    id SERIAL PRIMARY KEY,
    shopping_list_id INTEGER NOT NULL REFERENCES shopping_lists(id) ON DELETE CASCADE,
    ingredient_name VARCHAR(255) NOT NULL,
    category VARCHAR(50) DEFAULT 'otros',
    quantity VARCHAR(100),
    unit VARCHAR(50),
    purchased BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- INDICES PARA MEJORAR RENDIMIENTO
-- =====================================================
CREATE INDEX idx_user_forms_user_id ON user_forms(user_id);
CREATE INDEX idx_user_favorites_user_id ON user_favorites(user_id);
CREATE INDEX idx_recipes_categoria ON recipes(categoria);
CREATE INDEX idx_recipes_condicion ON recipes(condicion);
CREATE INDEX idx_recipes_tipo_dieta ON recipes(tipo_dieta);
CREATE INDEX idx_weekly_menus_user_week ON weekly_menus(user_id, week_start);
CREATE INDEX idx_shopping_lists_user_week ON shopping_lists(user_id, week_start);
CREATE INDEX idx_shopping_list_items_list ON shopping_list_items(shopping_list_id);
CREATE INDEX idx_meal_tracking_user_date ON meal_tracking(user_id, tracking_date);
CREATE INDEX idx_symptom_logs_user_date ON symptom_logs(user_id, tracking_date);
CREATE INDEX idx_symptom_logs_meal ON symptom_logs(meal_tracking_id);

-- =====================================================
-- DATOS DE PRUEBA: RECETAS
-- =====================================================
INSERT INTO recipes (titulo, descripcion, categoria, condicion, tipo_dieta, imagen_url, instrucciones, ingredientes) VALUES

-- DESAYUNOS
('Avena con frutas', 'Avena cocida con plátano y fresas naturales', 'desayuno', 'diabetes', 'omnivora', 'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?w=400', '1. Hervir agua\n2. Agregar avena\n3. Cocinar 5 minutos\n4. Agregar frutas', '1 taza de avena\n1 plátano\nFresas al gusto\nCanela'),
('Huevos revueltos con espinaca', 'Huevos con verduras y tostada integral', 'desayuno', 'hipertension', 'vegetariana', 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=400', '1. Sofreír espinaca\n2. Agregar huevos\n3. Revolver hasta cocinar', '2 huevos\n1 taza espinaca\nSal baja en sodio\nTostada integral'),
('Yogur con granola', 'Yogur natural con granola y miel', 'desayuno', 'renal', 'vegetariana', 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400', '1. Colocar yogur en tazón\n2. Agregar granola\n3. Untar miel', '1 yogur natural\nGranola sin sal\n1 cda miel'),
('Smoothie de proteínas', 'Batido proteico con frutas y leche', 'desayuno', 'general', 'omnivora', 'https://images.unsplash.com/photo-1505252585461-04db1eb84625?w=400', '1. Licuar todos los ingredientes\n2. Servir frío', '1 scoop proteína\n1 banana\nLeche de almendras\nHielo'),

-- ALMUERZOS
('Ensalada de pollo', 'Lechuga, pollo a la plancha, tomate y aderezo light', 'almuerzo', 'diabetes', 'omnivora', 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400', '1. Cocinar pollo a la plancha\n2. Cortar verduras\n3. Mezclar todo\n4. Agregar aderezo', '200g pechuga de pollo\nLechuga\nTomate\nAderezo light'),
('Arroz integral con verduras', 'Arroz integral con vegetales al wok', 'almuerzo', 'hipertension', 'vegetariana', 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400', '1. Cocinar arroz integral\n2. Saltear verduras\n3. Mezclar', '1 taza arroz integral\nBrócoli\nZanahoria\nPimiento\nSalsa de soja baja en sodio'),
('Sopa de vegetales', 'Sopa ligera con verduras frescas', 'almuerzo', 'renal', 'vegetariana', 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400', '1. Hervir caldo sin sal\n2. Agregar verduras\n3. Cocinar 20 min', 'Caldo sin sal\nCalabacín\nZanahoria\nApio\nCebolla'),
('Pechuga de pollo con quinoa', 'Pollo a la plancha con quinoa y verduras', 'almuerzo', 'general', 'omnivora', 'https://images.unsplash.com/photo-1432139555190-58524dae6a55?w=400', '1. Cocinar quinoa\n2. Preparar pollo\n3. Servir con verduras', '200g pechuga\n1 taza quinoa\nVerduras al vapor'),

-- CENAS
('Pescado al horno', 'Filete de pescado con limón y hierbas', 'cena', 'diabetes', 'omnivora', 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400', '1. Sazonar pescado\n2. Agregar limón y hierbas\n3. Hornear 20 min a 180°C', '200g filete de pescado\nLimón\nHierbas provenzales\nAceite de oliva'),
('Pollo a la plancha con ensalada', 'Pechuga de pollo con especias y ensalada verde', 'cena', 'hipertension', 'omnivora', 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=400', '1. Sazonar pollo\n2. Cocinar a la plancha\n3. Preparar ensalada', '200g pechuga de pollo\nLechuga\nEspinaca\nVinagreta'),
('Verduras asadas', 'Mix de verduras al horno con aceite de oliva', 'cena', 'renal', 'vegetariana', 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400', '1. Cortar verduras\n2. Rociar con aceite de oliva\n3. Hornear 25 min', 'Calabacín\nBerenjena\nPimiento\nCebolla\nAceite de oliva'),
('Tofu salteado con vegetales', 'Tofu con verduras al wok y salsa de soja', 'cena', 'general', 'vegana', 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400', '1. Cortar tofu\n2. Saltear con verduras\n3. Agregar salsa', '200g tofu firme\nBrócoli\nZanahoria\nSalsa de soja'),

-- SNACKS
('Frutos secos mixtos', 'Mix de almendras, nueces y pasas', 'snack', 'diabetes', 'vegetariana', 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=400', '1. Mezclar frutos secos\n2. Porcionar en bolsas', 'Almendras\nNueces\nPasas\nSemillas de calabaza'),
('Manzana con peanut butter', 'Manzana fresca con crema de maní natural', 'snack', 'hipertension', 'vegana', 'https://images.unsplash.com/photo-1568702846914-96b305d2uj96?w=400', '1. Cortar manzana\n2. Untar crema de maní', '1 manzana\n2 cdas crema de maní sin azúcar'),
('Galletas de arroz con aguacate', 'Galletas integrales con aguacate', 'snack', 'renal', 'vegana', 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=400', '1. Tostar galletas\n2. Agregar aguacate\n3. Sazonar', 'Galletas de arroz\nAguacate\nSal rosa\nLimón'),
('Yogur griego con berries', 'Yogur griego con fresas y arándanos', 'snack', 'general', 'omnivora', 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400', '1. Colocar yogur\n2. Agregar berries\n3. Endulzar con miel', '1 taza yogur griego\nFresas\nArándanos\nMiel');

-- =====================================================
-- CREAR USUARIO DE PRUEBA (contraseña: 123456)
-- =====================================================
INSERT INTO users (name, email, password) VALUES 
('Usuario Demo', 'demo@medifeast.com', '$2b$10$iQ4IxhWzYCtIRjloDEm0DuRJ/S9XpLUiHkTTPQn5Oz3d3rIfcG2gi');

-- =====================================================
-- VERIFICACIÓN
-- =====================================================
SELECT 'Tablas creadas exitosamente' AS status;
SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';