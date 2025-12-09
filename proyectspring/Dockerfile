# Build stage: compile the project and produce a single executable JAR
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /workspace

# Copy only Maven files first to leverage Docker cache for dependencies
# When building from repository root the build context is the repo root,
# so reference the paths under `proyectspring/`.
COPY proyectspring/pom.xml ./pom.xml
COPY proyectspring/mvnw ./mvnw
COPY proyectspring/.mvn .mvn
RUN mvn -B -f pom.xml dependency:go-offline

# Copy sources and build
COPY proyectspring/src ./src
RUN mvn -B -DskipTests package

### Runtime stage: smaller image that only runs the JAR
FROM eclipse-temurin:21-jre AS runtime
LABEL maintainer="Frederick Iribarren <frederickiribarren@gmail.com>"
LABEL description="Proyecto GestorDeGastos - Producción"
LABEL version="1.0"


WORKDIR /app
# copy the fat/boot jar produced by the build stage
COPY --from=build /workspace/target/*.jar app.jar

# Create non-root user for improved security and ensure runtime directories are writable
RUN addgroup --system app && adduser --system --ingroup app app || true \
	&& mkdir -p /app/data \
	&& chown -R app:app /app
USER app

ENV SPRING_PROFILES_ACTIVE=production
EXPOSE 8080

# healthcheck (optional — requires actuator or a valid endpoint)
HEALTHCHECK --interval=30s --timeout=5s CMD curl -f http://localhost:8080/actuator/health || exit 1

CMD ["java","-Xms128m","-Xmx512m","-jar","/app/app.jar"]
