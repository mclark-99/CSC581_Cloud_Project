# CSC581_Cloud_Project
# KubePix
**A Kubernetes-Based Image Sharing and Processing Pipeline**

## Project Overview

KubePix is a cloud-native image processing application that
allows users to upload, optimize, store, and retrieve images
through a user-friendly web interface.

The application uses a distributed microservices architecture
deployed on a three-node Kubernetes cluster using FABRIC and
RKE2. Each application component is independently containerized
and managed through Kubernetes Deployments and Services.

The project demonstrates practical cloud computing concepts,
including containerization, service discovery, horizontal
scaling, self-healing, persistent storage, and application
health monitoring.

## YouTube Video Demo Link:
https://www.youtube.com/watch?v=c6S8vT5Zby4

## Features

- Image upload and preview
- Image resizing and compression
- Upload success confirmation
- Protection against accidental repeated submissions
- Dynamic gallery of processed images
- Persistent image storage
- Independent microservice deployments
- Horizontal scaling
- Automatic pod recovery
- Liveness and readiness probes
- CPU and memory resource management

## Technologies Used

- HTML, CSS, and JavaScript
- Node.js
- Express.js
- Multer
- Nginx
- Docker
- Docker Hub
- Kubernetes
- RKE2
- FABRIC Testbed
- Git and GitHub

## Project Architecture

KubePix consists of three independently deployed application
components.

### Frontend

An Nginx-based web interface that allows users to select,
preview, and upload images, as well as browse previously
processed images through the gallery.

### Web API

A Node.js and Express.js service that handles incoming image
uploads, forwards requests to the image processor, and
provides access to stored images.

### Image Processor

A Node.js service responsible for resizing and compressing
uploaded images. Processed images are assigned unique
filenames and saved to persistent storage.

### Persistent Storage

A Kubernetes Persistent Volume (PV) and Persistent Volume
Claim (PVC) provide persistent storage for processed images.

The storage volume is mounted directly into the image
processor container at `/app/images`, allowing images to
remain accessible after pod deletion and redeployment.

## Application Data Flow

```mermaid
flowchart TD
    A[User Browser] --> B[Frontend - Nginx]
    A --> C[Web API - Express]
    C --> D[Image Processor]
    D --> E[Persistent Volume / PVC]
    E --> D
    D --> C
    C --> A
```

## Kubernetes Services

| Component | Service Type | Service Port | NodePort |
|---|---|---|---|
| Frontend | NodePort | 80 | 30081 |
| Web API | NodePort | 3000 | 30080 |
| Image Processor | ClusterIP | 3002 | N/A |

The frontend and Web API are accessible through NodePort
Services. The image processor communicates internally
through a ClusterIP Service and Kubernetes DNS.

## Deployment Environment

The final application was deployed on a three-node FABRIC
slice configured with RKE2.

- Node 1: Kubernetes control plane
- Node 2: Worker node
- Node 3: Worker node

Docker images are hosted on Docker Hub and referenced
through Kubernetes deployment manifests.

## Deployment Instructions

### Prerequisites

- Active FABRIC slice
- Configured RKE2 Kubernetes cluster
- kubectl access
- SSH access to the cluster
- Configured persistent storage

### Clone the Repository

```bash
git clone https://github.com/mclark-99/CSC581_Cloud_Project.git
cd CSC581_Cloud_Project
```

### Deploy the Application

After configuring the persistent storage backend, apply
the Kubernetes manifests:

```bash
kubectl apply -f kubernetes/
```

### Verify Deployment

```bash
kubectl get nodes
kubectl get pods -o wide
kubectl get svc
kubectl get pv,pvc
```

### Access the Application

Establish an SSH tunnel to the FABRIC cluster that forwards
local ports 30081 and 30080 to the corresponding NodePorts.

Frontend:

http://localhost:30081

Gallery:

http://localhost:30081/gallery.html

## Persistent Storage

KubePix uses the following storage configuration:

| Property | Configuration |
|---|---|
| Persistent Volume | kubepix-pv |
| Persistent Volume Claim | kubepix-pvc |
| Capacity | 5 GiB |
| Access Mode | ReadWriteMany |
| Reclaim Policy | Retain |
| Storage Directory | /opt/data/kubepix |
| Container Mount | /app/images |

Persistence was verified by deleting the image processor
pod and allowing Kubernetes to automatically recreate it.
Previously processed images remained accessible through
the gallery after pod replacement.

## Health Monitoring

Liveness and readiness probes are configured for all three
application components.

Liveness probes monitor container responsiveness, while
readiness probes determine whether containers are ready
to receive traffic.

### Image Processor Resource Configuration

| Resource | Request | Limit |
|---|---|---|
| CPU | 100m | 500m |
| Memory | 128Mi | 512Mi |

Resource requests and limits help Kubernetes schedule
workloads and control resource consumption.

## Testing and Verification

### End-to-End Testing

Retrieve the list of stored images:

```bash
curl --max-time 10 http://192.168.1.1:30080/images
```

Upload a test image from node1, replacing the example path
with an existing image file:

```bash
curl --max-time 30 -X POST \
  -F "image=@/path/to/test-image.jpg" \
  -D - \
  -o /tmp/processed-image.jpg \
  http://192.168.1.1:30080/images
```

Verify that the processed image was saved:

```bash
ls -lh /opt/data/kubepix
```

Retrieve the updated image list:

```bash
curl --max-time 10 http://192.168.1.1:30080/images
```

Refresh the gallery to confirm that the newly processed
image is accessible.

### Self-Healing and Persistence

Delete the image processor pod:

```bash
kubectl delete pod -l app=kubepix-image-processor
```

Monitor automatic pod replacement:

```bash
kubectl get pods -w
```

Once the replacement pod is ready, verify that previously
processed images remain available:

```bash
kubectl exec deployment/kubepix-image-processor \
  -- ls -lh /app/images
```

### Horizontal Scaling

Scale the frontend from one replica to three replicas:

```bash
kubectl scale deployment kubepix-frontend --replicas=3
kubectl rollout status deployment/kubepix-frontend
kubectl get pods -o wide
```

During testing, Kubernetes distributed the three frontend
replicas across all three cluster nodes. The application
and gallery remained accessible.

Return to the original configuration:

```bash
kubectl scale deployment kubepix-frontend --replicas=1
```

### Logs and Metrics

```bash
kubectl logs deployment/kubepix-image-processor
kubectl logs deployment/kubepix-web-api
kubectl top pods
kubectl top nodes
```

## Testing Results

| Test | Result |
|---|---|
| FABRIC/RKE2 deployment | Passed |
| Image upload | Passed |
| Image processing | Passed |
| Persistent storage | Passed |
| Gallery retrieval | Passed |
| Pod replacement | Passed |
| Data persistence after pod replacement | Passed |
| Horizontal scaling | Passed |
| Health and readiness probes | Passed |
| Resource configuration | Passed |
| Logs and metrics | Passed |
| End-to-end API testing | Passed |

## Known Limitations and Future Work

- User authentication and individual image galleries
- Image deletion and management
- Automated horizontal pod scaling
- Public HTTPS access
- Centralized logging and monitoring dashboards
- Automated CI/CD pipeline
- Performance and load testing
- Storage backup and disaster recovery

## Project Deliverables

- Initial architecture and project proposal
- Application source code
- Dockerfiles
- Kubernetes deployment and service manifests
- Persistent storage manifests
- Final technical report
- Final demonstration video

## Author

**Maiti Clark**

CSC581 - Cloud Computing

Master of Science in Computer Science

West Chester University

December 2026
