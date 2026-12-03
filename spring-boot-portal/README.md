# Community Renewable Energy Awareness & Management Portal

Full-stack Java 17, Spring Boot 3, Spring Security, Spring Data JPA, Thymeleaf, Bootstrap 5, and MySQL web application.

## Prerequisites
- Java 17 (JDK 17+)
- Apache Maven 3.9+
- MySQL 8.0+

## 1. MySQL Database Setup
```sql
CREATE DATABASE IF NOT EXISTS community_energy CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## 2. Environment Variables
Set the database connection and optional initial admin credentials outside source code:
```bash
export DB_URL="jdbc:mysql://localhost:3306/community_energy?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
export DB_USERNAME="root"
export DB_PASSWORD="your_mysql_password"
export PORTAL_ADMIN_EMAIL="admin@community.org"
export PORTAL_ADMIN_PASSWORD="your_chosen_admin_password"
```

## 3. Run Locally
```bash
mvn clean spring-boot:run
```
Open `http://localhost:8080`.

## 4. Run Tests
```bash
mvn test
```

## 5. Docker Deployment
```bash
docker build -t community-energy-portal .
docker run -p 8080:8080 \
  -e DB_URL="jdbc:mysql://host.docker.internal:3306/community_energy?useSSL=false&allowPublicKeyRetrieval=true" \
  -e DB_USERNAME="root" \
  -e DB_PASSWORD="your_mysql_password" \
  community-energy-portal
```

## 6. Push to GitHub
```bash
git init
git add .
git commit -m "Add Community Renewable Energy Awareness & Management Portal"
git branch -M main
git remote add origin https://github.com/<username>/community-renewable-energy-portal.git
git push -u origin main
```
