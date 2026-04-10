output "hosting_url" {
  description = "URL padrão do site no Firebase Hosting"
  value       = "https://${var.site_id}.web.app"
}

output "hosting_site_id" {
  description = "ID do site criado no Firebase Hosting"
  value       = google_firebase_hosting_site.ruup_website.site_id
}

output "firebase_project_id" {
  description = "ID do projeto Firebase"
  value       = google_firebase_project.default.project
}
