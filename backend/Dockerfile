# Stage 1: Build Spring Boot executable JAR
FROM maven:3.9.9-eclipse-temurin-21-alpine AS builder
WORKDIR /app

COPY pom.xml .
RUN mvn -B -q dependency:go-offline

COPY src ./src
RUN mvn -B -DskipTests package

# Stage 2: Minimal JRE runtime image
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

RUN apk add --no-cache wget \
    && addgroup -S shopcentral \
    && adduser -S shopcentral -G shopcentral

COPY --from=builder /app/target/shopcentral-backend-*.jar app.jar
RUN chown shopcentral:shopcentral app.jar

USER shopcentral
EXPOSE 8080

ENTRYPOINT ["java", "-jar", "/app/app.jar"]
