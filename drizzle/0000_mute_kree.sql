CREATE TABLE `atajos` (
	`id` text PRIMARY KEY NOT NULL,
	`nombre` text NOT NULL,
	`categoria_id` text NOT NULL,
	`cuenta_id` text NOT NULL,
	`monto_sugerido` integer NOT NULL,
	`orden` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`categoria_id`) REFERENCES `categorias`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`cuenta_id`) REFERENCES `cuentas`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "atajos_monto" CHECK("atajos"."monto_sugerido" > 0)
);
--> statement-breakpoint
CREATE TABLE `categorias` (
	`id` text PRIMARY KEY NOT NULL,
	`nombre` text NOT NULL,
	`grupo` text NOT NULL,
	`activa` integer DEFAULT true NOT NULL,
	`monto_estimado` integer,
	CONSTRAINT "categorias_grupo" CHECK("categorias"."grupo" in ('gastos', 'gustos', 'ahorro'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `categorias_nombre_unique` ON `categorias` (`nombre`);--> statement-breakpoint
CREATE TABLE `cuentas` (
	`id` text PRIMARY KEY NOT NULL,
	`nombre` text NOT NULL,
	`saldo_inicial` integer DEFAULT 0 NOT NULL,
	`activa` integer DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `cuentas_nombre_unique` ON `cuentas` (`nombre`);--> statement-breakpoint
CREATE TABLE `movimientos` (
	`id` text PRIMARY KEY NOT NULL,
	`tipo` text NOT NULL,
	`monto` integer NOT NULL,
	`fecha` text NOT NULL,
	`cuenta_id` text NOT NULL,
	`cuenta_destino_id` text,
	`categoria_id` text,
	`grupo` text,
	`mes_presupuesto` text,
	`nota` text,
	`creado_en` text DEFAULT (datetime('now')) NOT NULL,
	`actualizado_en` text DEFAULT (datetime('now')) NOT NULL,
	FOREIGN KEY (`cuenta_id`) REFERENCES `cuentas`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`cuenta_destino_id`) REFERENCES `cuentas`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`categoria_id`) REFERENCES `categorias`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "movimientos_tipo" CHECK("movimientos"."tipo" in ('gasto', 'sueldo', 'extra', 'transferencia')),
	CONSTRAINT "movimientos_monto" CHECK("movimientos"."monto" > 0),
	CONSTRAINT "movimientos_gasto" CHECK("movimientos"."tipo" <> 'gasto' or ("movimientos"."categoria_id" is not null and "movimientos"."grupo" is not null)),
	CONSTRAINT "movimientos_sueldo" CHECK("movimientos"."tipo" <> 'sueldo' or "movimientos"."mes_presupuesto" is not null),
	CONSTRAINT "movimientos_transferencia" CHECK("movimientos"."tipo" <> 'transferencia' or ("movimientos"."cuenta_destino_id" is not null and "movimientos"."cuenta_destino_id" <> "movimientos"."cuenta_id"))
);
--> statement-breakpoint
CREATE INDEX `movimientos_fecha` ON `movimientos` (`fecha`);--> statement-breakpoint
CREATE INDEX `movimientos_categoria_fecha` ON `movimientos` (`categoria_id`,`fecha`);--> statement-breakpoint
CREATE TABLE `pagos_prestamo` (
	`id` text PRIMARY KEY NOT NULL,
	`prestamo_id` text NOT NULL,
	`monto` integer NOT NULL,
	`fecha` text NOT NULL,
	`cuenta_id` text NOT NULL,
	FOREIGN KEY (`prestamo_id`) REFERENCES `prestamos`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`cuenta_id`) REFERENCES `cuentas`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "pagos_monto" CHECK("pagos_prestamo"."monto" > 0)
);
--> statement-breakpoint
CREATE INDEX `pagos_prestamo_prestamo` ON `pagos_prestamo` (`prestamo_id`);--> statement-breakpoint
CREATE TABLE `prestamos` (
	`id` text PRIMARY KEY NOT NULL,
	`direccion` text NOT NULL,
	`persona` text NOT NULL,
	`monto` integer NOT NULL,
	`fecha` text NOT NULL,
	`fecha_limite` text,
	`cuenta_id` text NOT NULL,
	`nota` text,
	`creado_en` text DEFAULT (datetime('now')) NOT NULL,
	FOREIGN KEY (`cuenta_id`) REFERENCES `cuentas`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "prestamos_direccion" CHECK("prestamos"."direccion" in ('preste', 'debo')),
	CONSTRAINT "prestamos_monto" CHECK("prestamos"."monto" > 0),
	CONSTRAINT "prestamos_fecha_limite" CHECK("prestamos"."fecha_limite" is null or "prestamos"."fecha_limite" >= "prestamos"."fecha")
);
--> statement-breakpoint
CREATE TABLE `presupuestos_mes` (
	`mes` text PRIMARY KEY NOT NULL,
	`pct_gastos` integer DEFAULT 50 NOT NULL,
	`pct_gustos` integer DEFAULT 30 NOT NULL,
	`pct_ahorro` integer DEFAULT 20 NOT NULL,
	CONSTRAINT "presupuestos_suma_100" CHECK("presupuestos_mes"."pct_gastos" + "presupuestos_mes"."pct_gustos" + "presupuestos_mes"."pct_ahorro" = 100)
);
