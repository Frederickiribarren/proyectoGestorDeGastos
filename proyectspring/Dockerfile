# Build stage: compile the project and produce a single executable JAR
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /workspace

# Copy only Maven files first to leverage Docker cache for dependencies
COPY pom.xml mvnw ./
COPY .mvn .mvn
RUN mvn -B -f pom.xml dependency:go-offline

# Copy sources and build
COPY src ./src
RUN mvn -B -DskipTests package

### Runtime stage: smaller image that only runs the JAR
FROM eclipse-temurin:17-jre-focal AS runtime
LABEL maintainer="Frederick Iribarren <frederickiribarren@gmail.com>"
LABEL description="Proyecto GestorDeGastos - Producción"
LABEL version="1.0"

WORKDIR /app
# copy the fat/boot jar produced by the build stage
COPY --from=build /workspace/target/*.jar app.jar

# Create non-root user for improved security
RUN addgroup --system app && adduser --system --ingroup app app || true
USER app

ENV SPRING_PROFILES_ACTIVE=production
EXPOSE 8080

# healthcheck (optional — requires actuator or a valid endpoint)
HEALTHCHECK --interval=30s --timeout=5s CMD curl -f http://localhost:8080/actuator/health || exit 1

CMD ["java","-Xms128m","-Xmx512m","-jar","/app/app.jar"]
