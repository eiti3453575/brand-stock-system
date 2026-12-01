const requiredEnvVars = ['MONGO_URI', 'JWT_SECRET'];


for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.warn('⚠️ Warning: Environment variable ' + envVar + ' is missing!');
  }
}


export const env = {
  PORT: process.env.PORT || 5000,
  MONGO_URI: process.env.MONGO_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  NODE_ENV: process.env.NODE_ENV || 'development'
};