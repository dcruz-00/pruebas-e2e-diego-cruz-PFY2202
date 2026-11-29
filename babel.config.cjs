// Solo lo usa Jest (babel-jest) para transformar JSX. Vite no lo lee.
// Los import/export se mantienen: Jest corre en modo ESM (ver el script "test").
module.exports = {
  presets: ['@babel/preset-react'],
}