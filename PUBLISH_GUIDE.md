# Guía de publicación — CryptoLayer Architecture CLI

Paso a paso para publicar en GitHub y NPM.

---

## 1. Crear el repositorio en GitHub

1. Ve a https://github.com/new
2. Nombre del repositorio: `cryptolayer-architecture`
3. Descripción: `BFF + Encrypted Transport + Atomic Design + Clean Layers for Next.js`
4. Público ✅
5. NO inicializar con README (ya tienes el tuyo)
6. Crear repositorio

Luego en tu máquina local:

```bash
cd cryptolayer-architecture
git init
git add .
git commit -m "feat: initial release v1.0.0"
git branch -M main
git remote add origin https://github.com/Ericksistem/cryptolayer-architecture.git
git push -u origin main
```

---

## 2. Crear cuenta en NPM

1. Ve a https://www.npmjs.com/signup
2. Username: recomendado usar `ericksistem` para consistencia con GitHub
3. Verifica tu email antes de publicar
4. Activa 2FA (requerido por NPM para publicar paquetes)

---

## 3. Preparar el package.json antes de publicar

Asegúrate de que el package.json tiene `"type": "module"` ya que el CLI usa ES modules:

```bash
# Agrega esta línea al package.json después de "version":
# "type": "module",
```

Y que el archivo bin tiene permisos de ejecución:

```bash
chmod +x bin/cryptolayer.js
```

---

## 4. Verificar el paquete localmente

```bash
npm install     # instala dependencias
npm link        # registra el CLI globalmente en tu máquina
cryptolayer --version
cryptolayer info
cryptolayer init test-project
```

Si todo funciona, continúa al paso 5.

---

## 5. Publicar en NPM

```bash
npm login       # te pedirá username, password y OTP de 2FA
npm publish     # publica cryptolayer-cli en el registry de NPM
```

Verifica que apareció en: https://www.npmjs.com/package/cryptolayer-cli

---

## 6. Instalar desde NPM (prueba final)

En cualquier otra máquina o en una terminal nueva:

```bash
npm install -g cryptolayer-cli
cryptolayer --version
cryptolayer init mi-proyecto
```

---

## 7. Versionar futuras actualizaciones

```bash
# Parche (bug fix)
npm version patch   # 1.0.0 → 1.0.1
git push --follow-tags
npm publish

# Minor (nueva feature, no breaking)
npm version minor   # 1.0.0 → 1.1.0

# Major (breaking change en la spec)
npm version major   # 1.0.0 → 2.0.0
```

---

## 8. GitHub Release (opcional pero recomendado)

1. Ve a tu repo → Releases → Draft a new release
2. Tag: `v1.0.0`
3. Título: `CryptoLayer Architecture v1.0.0`
4. Descripción: copia el contenido relevante del README
5. Publish release

Esto da visibilidad adicional y permite a la comunidad seguir las versiones.

---

## 9. Difusión (para llegar a la comunidad)

Una vez publicado, comparte en:

- **Reddit**: r/nextjs, r/reactjs — escribe un post técnico explicando el problema que resuelve
- **Dev.to / Hashnode**: artículo con el flujo completo y el diagrama
- **LinkedIn**: post técnico con el link al repo y al paquete NPM
- **X/Twitter**: `#nextjs #typescript #webdev`
