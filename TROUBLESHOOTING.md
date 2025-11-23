# Troubleshooting pnpm Installation Issues

## Error: `ERR_PNPM_META_FETCH_FAIL` / `ERR_INVALID_THIS`

This error is often caused by:
1. **pnpm version bug** (especially pnpm 8.0.0)
2. **Node.js version compatibility**
3. **Network/proxy issues**

## Solutions

### Solution 1: Update pnpm (Recommended)
```bash
npm install -g pnpm@latest
```

Then try again:
```bash
pnpm install
```

### Solution 2: Use npm instead (Fallback)
If pnpm continues to fail, you can use npm:

```bash
npm install
```

Then use npm commands:
- `npm run dev` instead of `pnpm dev`
- `npm run build` instead of `pnpm build`

### Solution 3: Clear pnpm cache and retry
```bash
pnpm store prune
rm -rf node_modules
rm pnpm-lock.yaml
pnpm install
```

### Solution 4: Check Node.js version
Ensure you have Node.js 18+:
```bash
node --version
```

If using an older version, update Node.js from [nodejs.org](https://nodejs.org/)

### Solution 5: Network/Proxy Issues
If behind a corporate proxy:
```bash
pnpm config set registry https://registry.npmjs.org/
pnpm config set strict-ssl false  # Only if needed
```

### Solution 6: Use yarn (Alternative)
```bash
npm install -g yarn
yarn install
yarn dev
```

## Quick Fix Script

Run this in PowerShell:
```powershell
# Update pnpm
npm install -g pnpm@latest

# Clear cache
pnpm store prune

# Try install again
cd manager-dashboard
pnpm install
```

If still failing, use npm:
```powershell
cd manager-dashboard
npm install
npm run dev
```

