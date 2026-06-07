from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "FoodFlow AI Recommendations"
    host: str = "0.0.0.0"
    port: int = 8000
    mongo_uri: str = "mongodb://127.0.0.1:27017/fooddelivery"
    use_mongo: bool = True
    cf_components: int = 12
    trending_window_days: int = 14
    min_interactions_for_cf: int = 3


settings = Settings()
