import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));

// index.ts (plantilla mínima)

// =========== 1) TIPOS E INTERFACES ===========

// TODO: Define aquí tus tipos e interfaces (sin 'any'):

// export type Rol = OPCIONES;
export type Rol = 'cliente' | 'administrador';

// export interface Usuario {}
export interface Usuario {
  nombre: string;
  edad: number;
  email: string;
  activo: boolean;
  rol: Rol;
}

// export interface Producto {}
export interface ProductoI {
  nombre: string;
  precio: number;
  descuento: number;
  stock: number;
  categoria: string;
}

// Para la compra:
// export interface ItemRecibo {}
export interface ItemRecibo {
  nombre: string;
  precioxUnidad: number;
  cantidad: number;
  subtotal: number;
  categoria: string;
  descuentoAplicado: number;
}

// export interface Recibo { }
export interface Recibo {
  usuario: {
    nombre: string;
    email: string;
    rol: Rol;
  };
  items: ItemRecibo[];
  total: number;
  agotados: string[];
  fecha?: Date;
  idRecibo?: string;
}


// =========== 2) CLASE PRODUCTO ===========
// export class Producto implements Producto {
// TODO: declara las propiedades requeridas por Producto 
export class Producto implements ProductoI {
  nombre: string;
  precio: number;
  descuento: number;
  stock: number;
  categoria: string;
  
  // TODO: constructor({ ... }: Producto) { ... }
  //* ACLARACION IMPORTANTE: si en el metodo constructor el paramentro Producto (Perteneciente a la Interface)
  // tiene el mismo nombre Producto (Perteneciente a la Clase) es necesario cambiar su estructura para evitar
  // errores de ambiguedad. Es por ello que se mantiene el " export class Producto implements Producto " pero 
  // el constructor cambia su estructura a tomar valores primitivos en lugar de un objeto de tipo Producto. O sea
  // deja se ser constructor({ ... }: Producto) { ... } y pasa a ser constructor( ... ) { ... }
  
  constructor({nombre, precio, descuento, stock, categoria}: ProductoI ) {
    this.nombre = nombre;
    this.precio = precio;
    this.descuento = descuento;
    this.stock = stock;
    this.categoria = categoria;
  }

  // TODO: método flecha → calcularPrecioFinal = (): number => { ... }
  // Requisito: precio con descuento, redondeado a 2 decimales.
  calcularPrecioFinal = (): number => {
    const precioConDescuento = this.precio * (1 - this.descuento / 100);
    return Math.round(precioConDescuento * 100) / 100; // Redondear a 2 decimales
  }

  // TODO: método → actualizarStock(cantidad: number): number
  // Requisito: descontar stock (sin negativos) y retornar el stock restante.
  actualizarStock(cantidad: number): number {
    this.stock = Math.max(0, this.stock - cantidad);
    return this.stock;
  }
}


// =========== 3) FUNCIONES PRINCIPALES ===========
const validarEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); // Validación simple de email
};

export const crearUsuario = ( nombre: string, edad: number, email: string, rol: Rol, activo?: boolean ): Usuario => {
  // TODO:
  // - Validar edad > 0 y email (validación simple).
  if (edad <= 0) {
    throw new Error('La edad debe ser mayor que 0');
  }
  if (!validarEmail(email)) {
    throw new Error('El Email ingresado es inválido');
  }

  // - Si 'activo' es undefined → Math.random() < 0.8
  if (activo === undefined) {
    activo = Math.random() < 0.8;
  }
  
  // - Retornar objeto Usuario
  return { nombre, edad, email, activo, rol};
};

// export const crearProducto = (/* CAMPOS */) /*: Producto*/ => {
export const crearProducto = (nombre: string, precio: number, categoria: string, stock: number, descuento?: number): Producto => {
  // TODO:
  // - Validar precio >= 0 y stock >= 0
  if (precio < 0) {
    throw new Error('El precio debe ser mayor o igual a 0');
  }
  if (stock < 0) {
    throw new Error('El stock debe ser mayor o igual a 0');
  }

  // - Si 'descuento' es undefined → entero aleatorio en [0..20]
  const siDescuento = descuento !== undefined ? descuento : Math.floor(Math.random() * 21);
  
  // - Retornar instancia: new Producto({ ... })
  return new Producto({ nombre, precio, descuento: siDescuento, stock, categoria });
};

// export const resumenUsuarioYProductos = (/* CAMPOS */) /*: string*/ => {
export const resumenUsuarioYProductos = ( usuario: Usuario, productos: Producto[] ): string => { 
  // TODO:
  // - Usar template literals
  // - Incluir: nombre/email/rol del usuario
  // - Listar productos con su precio final
  const productosInfo = productos.map(p => `- ${p.nombre}: $${p.calcularPrecioFinal()}`).join('\n');
  return `Usuario: ${usuario.nombre}\nEmail: ${usuario.email}\nRol: ${usuario.rol}\nProductos:\n${productosInfo}\nPrecio Total: $${productos.reduce((total, p) => total + p.calcularPrecioFinal(), 0).toFixed(2)}`;
};


// =========== 4) PROMESA: SIMULAR COMPRA ===========
// export const simularCompra = async (/* CAMPOS */) /*: Promise<Recibo>*/ => {
export const simularCompra = async ( usuario: Usuario, productos: Producto[] ): Promise<Recibo> => {
  // TODO (función flecha asíncrona):
  // - Esperar ~2000 ms (usa setTimeout envuelto en Promesa)
  await new Promise(resolve => setTimeout(resolve, 2000));

  // - Si usuario.activo === false → lanzar Error (reject)
  if (!usuario.activo) {
    throw new Error('El usuario no está activo para realizar compras');
  }

  // - Intentar comprar 1 unidad por producto:
  //     * Si stock > 0: actualizarStock(1), calcular precio final, armar ItemRecibo
  //     * Si stock === 0: agregar a 'agotados'
  // - Usar desestructuración donde aporte claridad
  // - Retornar { usuario: { nombre, email, rol }, items, total, agotados }
  const items: ItemRecibo[] = [];
  const agotados: string[] = [];
  let total = 0;
  for (const producto of productos) {
    if (producto.stock > 0) {
      const precioFinal = producto.calcularPrecioFinal();
      producto.actualizarStock(1);
      items.push({
        nombre: producto.nombre,
        precioxUnidad: producto.precio,
        cantidad: 1,
        subtotal: precioFinal,
        categoria: producto.categoria,
        descuentoAplicado: producto.descuento
      });
      total += precioFinal;
    } else {
      agotados.push(producto.nombre);
    }
  }

  total = Math.round(total * 100) / 100; // Redondear a 2 decimales
  return {
    usuario: {
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol
    },
    items,
    total,
    agotados,
    fecha: new Date(),
    idRecibo: Math.random().toString(36).substring(2, 15) // ID aleatorio simple
  };
};


// =========== 5) EXTENSIONES ===========
// export const filtrarProductosPorCategoria = (/* CAMPOS*/) /*: Producto[]*/ => {
export const filtrarProductosPorCategoria = ( productos: Producto[], categoria: string ): Producto[] => {
  // TODO: retornar productos cuya categoria coincida
  return productos.filter(p => p.categoria === categoria);
};

// export const ordenarProductosPorPrecio = (/* CAMPOS */) /*: Producto[]*/ => {
  export const ordenarProductosPorPrecio = ( productos: Producto[] ): Producto[] => {
  // TODO:
  // - Retornar NUEVO arreglo (no mutar el original)
  // - Ordenar por producto.calcularPrecioFinal() (ascendente por defecto)
  return [...productos].sort((a, b) => a.calcularPrecioFinal() - b.calcularPrecioFinal());
};

// export const calcularValorInventario = (/* CAMPOS */) /*: number*/ => {
export const calcularValorInventario = ( productos: Producto[] ): number => {
  // TODO:
  // - ∑ (precioFinal * stock), redondeado a 2 decimales
  return Math.round(productos.reduce((total, p) => total + p.calcularPrecioFinal() * p.stock, 0) * 100) / 100;
};


// =========== 6) EJEMPLO ESPERADO (opcional para pruebas locales) ===========
const usuario1 = crearUsuario("Ana", 28, "ana@example.com", "cliente");
const producto1 = crearProducto("Laptop", 1200, "Electrónica", 5, 10);
const producto2 = crearProducto("Mouse", 25, "Accesorios", 0);

console.log(`Usuario: ${usuario1.nombre}, Email: ${usuario1.email}`);
console.log(`Producto: ${producto1.nombre}, Precio Final: ${producto1.calcularPrecioFinal()}`);

simularCompra(usuario1, [producto1, producto2])
  .then(console.log)
  .catch(console.error);