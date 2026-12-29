export interface CurrentWeather {
  temperature: number;
  unit: string;
}

export interface DailyForecastDay {
  date: string;
  min: number;
  max: number;
  weatherCode: number;
}

export interface DailyForecast {
  days: DailyForecastDay[];
  unit: string;
}
