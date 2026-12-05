# Docker Learning

A quick Docker reference for building images, running containers, mapping ports, and working with files and volumes.

## Run this project

Run these commands from the repository root. The Dockerfile is named `dockerfile` (lowercase), and the backend listens on port `3000`.

```bash
docker build -f dockerfile -t docker-learning .
docker run -d --name docker-learning-app -p 3000:3000 docker-learning
```

Open [http://localhost:3000](http://localhost:3000). Check the app with `docker logs docker-learning-app`, and stop it with `docker stop docker-learning-app`.

## Dockerfile essentials

A Dockerfile is a text recipe Docker follows to build an image. Each instruction adds a step or sets a default for containers made from that image.

| Instruction | What it does |
| --- | --- |
| `FROM node:alpine` | Selects a base image to build on. Most Dockerfiles start with `FROM`. |
| `WORKDIR /app` | Sets the working directory for later instructions and the container. |
| `COPY . .` | Copies files from the build context on your computer into the image. |
| `RUN npm install` | Runs a command while building the image; use it for installing dependencies or preparing files. |
| `EXPOSE 3000` | Documents the port the app uses. It does not publish the port; use `-p` with `docker run`. |
| `ENV NODE_ENV=production` | Sets an environment variable in the image and its containers. |
| `CMD ["node", "server.js"]` | Sets the default command when a container starts; it can be overridden. |
| `ENTRYPOINT ["node"]` | Sets the main executable; values supplied to `docker run` are passed to it. |
| `ARG VERSION=1` | Defines a build-time variable, optionally set with `--build-arg`. |

Example:

```dockerfile
FROM node:alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]
```

`.dockerignore` excludes files from the build context, such as `.env` and `node_modules`. Avoid copying secrets into images.

## Build commands

The final `.` is the build context: the directory whose files Docker can access for `COPY`.

| Command | What it does |
| --- | --- |
| `docker build -t my-app .` | Builds an image from the default `Dockerfile` and tags it `my-app`. |
| `docker build -f dockerfile -t my-app .` | Builds from a Dockerfile with a custom name or path. |
| `docker image build -t my-app .` | Long-form equivalent of `docker build`. |
| `docker build -t my-app:1.0 .` | Builds and tags an image with a name and version tag. |

## Image commands

An image is a template used to create containers.

| Command | What it does |
| --- | --- |
| `docker image ls` | Lists images stored locally (`docker images` is a short alias). |
| `docker image inspect my-app` | Shows detailed configuration and metadata for an image. |
| `docker image rm my-app` | Removes a local image; containers using it may need to be removed first. |
| `docker image pull nginx:latest` | Downloads an image from a registry, usually Docker Hub. |
| `docker image tag my-app username/my-app:1.0` | Adds a registry/repository name and tag to an image. |
| `docker image push username/my-app:1.0` | Uploads a tagged image to a registry; sign in first with `docker login`. |

`FROM` chooses a base image for a build, for example `FROM node:alpine`. Docker downloads it if it is not already available locally.

### Registry login and tags

| Command | What it does |
| --- | --- |
| `docker login` | Signs in to the default registry (usually Docker Hub); Docker prompts for credentials. |
| `docker login -u USERNAME` | Signs in with a username; enter the password or access token when prompted. |
| `docker logout` | Signs out of the default registry on this machine. |
| `docker tag my-app:latest username/my-app:1.0` | Tags a local image for a registry or gives it another name. |
| `docker push username/my-app:1.0` | Pushes the tagged image to the registry after login. |

## Container commands

A container is a running (or stopped) instance of an image.

| Command | What it does |
| --- | --- |
| `docker ps` | Lists running containers. |
| `docker ps -a` | Lists all containers, including stopped ones. |
| `docker run IMAGE` | Creates and starts a container from an image. |
| `docker run -d --name web -p 8080:80 nginx` | Runs Nginx in the background, names it `web`, and maps host port 8080 to container port 80. |
| `docker stop web` | Gracefully stops a running container. |
| `docker start web` | Starts a stopped container again. |
| `docker pause web` | Suspends processes in a running container. |
| `docker unpause web` | Resumes a paused container. |
| `docker restart web` | Restarts a container. |
| `docker logs web` | Displays the container's standard output and error. Add `-f` to follow new output. |
| `docker exec -it web sh` | Opens an interactive shell in a running container (`bash` may be available instead). |
| `docker inspect web` | Shows detailed information about a container; use an image name to inspect an image. |
| `docker rename web web-new` | Changes a container's name. |
| `docker stats` | Streams live CPU, memory, network, and disk I/O usage for running containers. Add `--no-stream` for a single snapshot. |
| `docker rm web` | Removes a stopped container. Stop it first if it is still running. |
| `docker rm -f web` | Stops and removes a container immediately. |

### Ports, input, and output

Use `-p HOST_PORT:CONTAINER_PORT` to publish a container port on your computer. For example, `-p 8080:80` lets you reach a service listening on container port 80 at `http://localhost:8080`. The first port is the host (your computer); the second is the container.

Use `-d` to run in the background. Use `-it` to connect your terminal for interactive input, such as `docker run -it alpine sh`. Container output is available with `docker logs CONTAINER`.

## Files and volumes

Use a bind mount to share a folder from your computer with a container:

```text
docker run -d --name web -p 8080:80 --mount type=bind,source=HOST_PATH,target=/usr/share/nginx/html nginx
```

Replace `HOST_PATH` with an existing folder on your computer. In PowerShell, for example:

```powershell
docker run -d --name web -p 8080:80 --mount "type=bind,source=$($PWD.Path)\site,target=/usr/share/nginx/html" nginx
```

The host path is the source; the path after `target=` is where the folder appears inside the container. Changes to shared files are visible from both sides.

For Docker-managed persistent storage, use a named volume:

```bash
docker volume create app-data
docker run -d --name app -v app-data:/app/data my-app
docker volume ls
docker volume inspect app-data
```

Named volumes are managed by Docker and are useful for data that should remain after a container is removed. Use bind mounts when you want to share a specific host folder, such as source code.

### Volume commands

| Command | What it does |
| --- | --- |
| `docker volume create app-data` | Creates a Docker-managed named volume. |
| `docker volume ls` | Lists named volumes. |
| `docker volume inspect app-data` | Shows details and the storage location for a volume. |
| `docker volume rm app-data` | Removes a volume that is not in use by a container. |
| `docker volume prune` | Removes unused volumes; review the confirmation prompt before proceeding. |
| `docker run --mount type=volume,source=app-data,target=/app/data my-app` | Mounts the named volume at `/app/data` in the container. |

### Network commands

Docker networks let containers communicate with each other. Containers on the same user-created bridge network can usually reach each other by container name.

| Command | What it does |
| --- | --- |
| `docker network ls` | Lists Docker networks. |
| `docker network create app-network` | Creates a user-defined network. |
| `docker network inspect app-network` | Shows network settings and connected containers. |
| `docker network connect app-network web` | Connects the running `web` container to the network. |
| `docker network disconnect app-network web` | Disconnects `web` from the network. |
| `docker network rm app-network` | Removes a network when no containers are connected to it. |

### Docker Compose

Compose starts and manages services defined in a `compose.yaml` or `docker-compose.yml` file. Run these commands from the directory containing that file.

| Command | What it does |
| --- | --- |
| `docker compose up` | Builds (if needed) and starts the services in the foreground. |
| `docker compose up -d` | Starts the services in the background. |
| `docker compose down` | Stops and removes the containers and default network created by `up`. |
| `docker compose ps` | Lists the services and their status. |
| `docker compose logs` | Displays output from the Compose services. Add `-f` to follow new output. |
| `docker compose exec -it SERVICE sh` | Opens an interactive shell in a running service container. |

### Usage and system cleanup

| Command | What it does |
| --- | --- |
| `docker system df` | Shows how much disk space Docker images, containers, volumes, and build cache use. |
| `docker system prune` | Removes stopped containers, unused networks, dangling images, and build cache after confirmation. |
| `docker system prune -a` | Also removes all unused images, not only dangling ones. |
| `docker system prune --volumes` | Also removes unused anonymous volumes; review carefully before confirming. |

Prune commands permanently remove unused Docker data. Check what will be affected before confirming, especially before using `-a` or `--volumes`.
