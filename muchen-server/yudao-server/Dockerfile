ARG MAVEN_IMAGE=maven:3.9.9-eclipse-temurin-8
ARG JRE_IMAGE=eclipse-temurin:8-jre

FROM ${MAVEN_IMAGE} AS build
WORKDIR /workspace

COPY pom.xml lombok.config ./
COPY yudao-dependencies ./yudao-dependencies
COPY yudao-framework ./yudao-framework
COPY yudao-module-system ./yudao-module-system
COPY yudao-module-infra ./yudao-module-infra
COPY yudao-module-member ./yudao-module-member
COPY yudao-module-app ./yudao-module-app
COPY yudao-server ./yudao-server

RUN --mount=type=cache,target=/root/.m2 \
    mvn -pl :muchen-server -am -DskipTests package

FROM ${JRE_IMAGE}

RUN mkdir -p /muchen-server
WORKDIR /muchen-server
COPY --from=build /workspace/yudao-server/target/muchen-server.jar app.jar

ENV TZ=Asia/Shanghai
ENV JAVA_OPTS="-Xms512m -Xmx512m -Djava.security.egd=file:/dev/./urandom"
ENV ARGS=""

EXPOSE 48080

CMD java ${JAVA_OPTS} -jar app.jar $ARGS
