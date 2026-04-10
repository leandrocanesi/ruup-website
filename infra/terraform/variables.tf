variable "project_id" {
  description = "ID do projeto no Google Cloud Platform"
  type        = string
}

variable "region" {
  description = "Região padrão do GCP"
  type        = string
  default     = "us-central1"
}

variable "site_id" {
  description = "ID do site no Firebase Hosting (deve ser único globalmente)"
  type        = string
  default     = "ruup-website"
}
