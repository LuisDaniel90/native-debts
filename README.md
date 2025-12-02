# Reminder Debts

Aplicacion movil para gestionar deudas personales. Registra a quien le debes, quien te debe, pagos y fechas de vencimiento.

## Caracteristicas

- **Gestion de personas/empresas**: Agrega contactos y asocia multiples deudas a cada uno
- **Registro de deudas**: Tipo "Me debe" o "Le debo", con descripcion, monto y fecha de vencimiento opcional
- **Pagos**: Registra abonos individuales o pagos en lote (distribucion automatica a deudas mas antiguas)
- **Archivado**: Archiva deudas saldadas y personas inactivas. No se permite borrar, solo archivar y restaurar
- **Notificaciones**: Alertas 1 dia antes y el dia del vencimiento
- **Estadisticas**: Dashboard con resumen de balances
- **Almacenamiento local**: SQLite, sin necesidad de internet ni login

## Tecnologias

- React Native + Expo SDK 54
- TypeScript
- NativeWind v4 (Tailwind CSS para React Native)
- expo-sqlite (base de datos local)
- expo-notifications (notificaciones push)
- expo-linear-gradient (UI con gradientes)
- React Navigation (navegacion)

## Instalacion

```bash
# Clonar repositorio
git clone <repo-url>
cd reminder-debts

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npx expo start
```

## Ejecutar la app

### Opcion 1: Expo Go (recomendado)
1. Instala **Expo Go** en tu celular (Play Store / App Store)
2. Ejecuta `npx expo start`
3. Escanea el codigo QR con tu celular

### Opcion 2: Navegador web
```bash
npm run web
```

### Opcion 3: Emulador Android (Genymotion)
1. Instala [Genymotion](https://www.genymotion.com/)
2. Crea y arranca un dispositivo virtual
3. Instala Expo Go en el emulador desde Play Store
4. Ejecuta `npx expo start`
5. En Expo Go, ingresa la URL: `exp://TU_IP:8081`

### Opcion 4: Android Studio
1. Configura `ANDROID_HOME` apuntando al SDK
2. Agrega `platform-tools` al PATH
3. Ejecuta `npx expo start` y presiona `a`

## Estructura del proyecto

```
src/
├── components/       # Componentes reutilizables
│   ├── Avatar.tsx
│   ├── DebtMiniCard.tsx
│   ├── EmptyState.tsx
│   ├── GradientButton.tsx
│   ├── GradientCard.tsx
│   ├── PaymentItem.tsx
│   ├── PersonCard.tsx
│   └── SummaryCard.tsx
├── context/
│   └── AppContext.tsx    # Estado global de la app
├── screens/          # Pantallas
│   ├── HomeScreen.tsx
│   ├── AddPersonScreen.tsx
│   ├── PersonDetailScreen.tsx
│   ├── AddDebtScreen.tsx
│   ├── DebtDetailScreen.tsx
│   ├── CalendarScreen.tsx
│   ├── StatsScreen.tsx
│   └── ArchivedScreen.tsx
├── services/
│   └── notifications.ts  # Servicio de notificaciones
├── storage/
│   └── database.ts       # Operaciones SQLite
├── theme/
│   └── index.ts          # Colores, espaciado, tipografia
├── types/
│   └── index.ts          # Tipos TypeScript
└── utils/
    └── format.ts         # Formateo de moneda y fechas
```

## Base de datos

SQLite con 3 tablas:

- **people**: id, name, type, createdAt, archived, archivedAt
- **debts**: id, personId, type, description, originalAmount, currentBalance, dueDate, createdAt, archived, archivedAt
- **payments**: id, debtId, amount, date, note

Archivo: `debts_v4.db` (almacenado localmente en el dispositivo)

## Scripts

```bash
npm start       # Inicia Expo
npm run android # Abre en Android
npm run ios     # Abre en iOS (solo Mac)
npm run web     # Abre en navegador
```

## Debug

Los datos de la base de datos se imprimen en consola al iniciar la app. Para verlos:
- **Web**: Abre DevTools (F12) > Console
- **Expo Go**: Sacude el dispositivo > "Open JS Debugger"

## Licencia

MIT
