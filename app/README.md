This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Datos de demostración (ambiente de pruebas)

Para ver las pantallas con datos (un delegado con su club, cuotas, entrenamientos y ligas; un organizador con dos torneos) hay un script que carga datos **inventados** en la base de pruebas:

```bash
DEMO_SEED_HOST=<un trozo del host de tu base de pruebas> npm run db:seed-demo
```

- **No borra nada** (a diferencia de `db:seed`, que vacía las tablas): solo agrega lo que falta, así que se puede correr cuantas veces haga falta. Volver a correrlo refresca las fechas (los próximos entrenamientos, el mes en curso).
- **Protección:** corre solo contra una base local o contra la que nombres en `DEMO_SEED_HOST` (por ejemplo `ep-nombre-12345`, el trozo del host de `DATABASE_URL`). Se niega en producción y si el host no coincide. Lee la base de `.env.development.local`, o de una `DATABASE_URL` definida en el shell; nunca usa `.env`.
- **Cuentas:** `delegado.prueba@amateur.test` y `organizador.prueba@amateur.test`. Si no existen, las crea con una contraseña al azar que se muestra **una sola vez** (las que ya existen no se tocan).
- Todo es inventado (nombres, DNI «99…», montos y correos); es seguro para este repositorio público.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
