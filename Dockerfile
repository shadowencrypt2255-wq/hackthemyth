# Use a lightweight Python image
FROM python:3.10-slim

# Set the working directory inside the cloud container
WORKDIR /app

# Copy all your project files into the cloud container
COPY . .

# Ensure the database file is initialized if it doesn't exist
RUN python3 -c "import server; server.init_db()"

# Expose the port your server uses
EXPOSE 8080

# Environment variable for the Port (Render uses this)
ENV PORT=8080

# Command to run your actual server script
CMD ["python", "server.py"]
