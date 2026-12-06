-- ============================================================
--  Datos de ejemplo.  Uso: psql -U postgres -d alimenta_comparte -f database/seed.sql
--  Cuentas de prueba:
--    administrador -> usuario: admin        contraseña: Admin123!
--    voluntario    -> usuario: voluntario1  contraseña: 123456
--    donador       -> usuario: donador1     contraseña: 123456
-- ============================================================
INSERT INTO usuarios (usuario, nombre, apellido, correo, password_hash, rol) VALUES
 ('admin',       'Administrador', 'General', 'admin@alimentaycomparte.org', crypt('Admin123!', gen_salt('bf', 10)), 'administrador'),
 ('voluntario1', 'Ana',           'Mamani',  'ana@correo.com',              crypt('123456',     gen_salt('bf', 10)), 'voluntario'),
 ('donador1',    'Carlos',        'Rojas',   'carlos@correo.com',           crypt('123456',     gen_salt('bf', 10)), 'donador');

INSERT INTO sedes (nombre, direccion, horario) VALUES
 ('Sede central',            'Av. Camacho #1234, Zona Central, La Paz',      'Lunes a viernes · 9:00 a 17:00'),
 ('Centro de acopio Sopocachi', 'Calle Rosendo Gutiérrez #456, Sopocachi',   'Lunes a sábado · 10:00 a 16:00'),
 ('Punto sur',               'Av. Ballivián #890, Calacoto',                 'Martes a sábado · 9:00 a 15:00');

-- Inventario (fechas relativas a hoy para ver las alertas funcionando)
INSERT INTO donaciones (id, usuario_id, nombre_donante, producto, tipo, cantidad, cantidad_disponible, fecha_vencimiento, descripcion, estado, registrado_por) VALUES
 (1, 3,    'Carlos Rojas',   'Arroz bolsa 5 kg',  'Granos y cereales', 40, 30, CURRENT_DATE + 180, 'Bolsas selladas',        'recibida',  2),
 (2, 3,    'Carlos Rojas',   'Leche en caja 1 L', 'Lácteos',           60, 48, CURRENT_DATE + 5,   NULL,                    'recibida',  2),
 (3, NULL, 'Supermercado Sur','Atún en lata',     'Enlatados',         80, 80, CURRENT_DATE + 400, NULL,                    'recibida',  2),
 (4, NULL, 'Panadería La Espiga','Pan de molde',  'Panadería',         30, 30, CURRENT_DATE + 2,   'Pan del día',           'recibida',  2),
 (5, NULL, 'Lácteos Andinos','Yogur natural',     'Lácteos',           20, 20, CURRENT_DATE - 3,   NULL,                    'recibida',  2),
 (6, NULL, 'Familia Pérez',  'Fideos 500 g',      'Granos y cereales', 50, 44, CURRENT_DATE + 250, NULL,                    'recibida',  2),
 (7, NULL, 'Iglesia San José','Aceite 1 L',       'Aceites y condimentos', 25, 25, CURRENT_DATE + 300, NULL,                'recibida',  2);
INSERT INTO donaciones (id, usuario_id, nombre_donante, producto, tipo, cantidad, cantidad_disponible, fecha_vencimiento, descripcion, estado) VALUES
 (8, 3, 'Carlos Rojas', 'Manzanas', 'Frutas y verduras', 15, 0, CURRENT_DATE + 6, 'Las llevo el sábado', 'pendiente');
SELECT setval('donaciones_id_seq', 8);

INSERT INTO beneficiarios (id, nombre, direccion, correo, integrantes, ingreso_mensual, condiciones) VALUES
 (1, 'Familia Quispe',  'Calle Murillo #210, Zona Max Paredes', 'quispe@correo.com',  5, 1200, 'Vive en un cuarto alquilado, un adulto sin empleo fijo.'),
 (2, 'Familia Condori', 'Av. Buenos Aires #75, Gran Poder',     'condori@correo.com', 4, 1500, 'Madre soltera con tres hijos en edad escolar.'),
 (3, 'Familia Choque',  'Calle Illampu #330, Zona Norte',       'choque@correo.com',  6,  900, 'Dos adultos mayores y cuatro menores a cargo.');
SELECT setval('beneficiarios_id_seq', 3);

INSERT INTO postulaciones (id, usuario_id, nombre, direccion, correo, condiciones, integrantes, ingreso_mensual, alimentos_necesarios, estado, beneficiario_id, resuelto_en) VALUES
 (1, NULL, 'Familia Quispe',  'Calle Murillo #210',   'quispe@correo.com',  'Vive en un cuarto alquilado.',        5, 1200, 'Arroz, leche, fideos', 'entregada', 1, now() - interval '12 days'),
 (2, NULL, 'Familia Condori', 'Av. Buenos Aires #75', 'condori@correo.com', 'Madre soltera con tres hijos.',       4, 1500, 'Arroz, leche, fideos', 'entregada', 2, now() - interval '20 days'),
 (3, NULL, 'Familia Choque',  'Calle Illampu #330',   'choque@correo.com',  'Adultos mayores y menores a cargo.',  6,  900, 'Atún, aceite, arroz',  'aprobada',  3, now() - interval '1 day');
INSERT INTO postulaciones (id, usuario_id, nombre, direccion, correo, condiciones, integrantes, ingreso_mensual, alimentos_necesarios) VALUES
 (4, NULL, 'Rosa Limachi', 'Calle Sagárnaga #150, Casco Viejo', 'rosa@correo.com', 'Perdió su empleo hace dos meses y vive con su madre.', 3, 600, 'Pan, leche, fideos, aceite');
SELECT setval('postulaciones_id_seq', 4);

-- Entregas ya realizadas (descuentan del inventario de arriba)
INSERT INTO entregas (id, beneficiario_id, postulacion_id, voluntario_id, fecha, observaciones) VALUES
 (1, 1, 1, 2, now() - interval '3 days',  'Entrega en la puerta de su casa'),
 (2, 2, 2, 2, now() - interval '10 days', NULL);
SELECT setval('entregas_id_seq', 2);
INSERT INTO entrega_items (entrega_id, donacion_id, cantidad) VALUES
 (1, 1, 4), (1, 2, 6), (1, 6, 3),
 (2, 1, 6), (2, 2, 6), (2, 6, 3);
