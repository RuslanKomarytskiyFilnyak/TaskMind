


require 'sinatra'
require 'sequel'
require 'json'
require 'jwt'
require 'dotenv/load'
require 'rack/cors'


use Rack::Cors do
  allow do
    origins '*'
    resource '*', headers: :any, methods: [:get, :post, :put, :delete, :options]
  end
end

# Conexión a PostgreSQL
DB = Sequel.connect(
  adapter: 'postgres',
  host: ENV['DB_HOST'],
  database: ENV['DB_NAME'],
  user: ENV['DB_USER'],
  password: ENV['DB_PASSWORD']
)

# Crear tabla si no existe
unless DB.table_exists?(:tasks)
  DB.create_table :tasks do
    primary_key :id
    String :title, null: false
    String :description
    Boolean :completed, default: false
    DateTime :created_at, default: Sequel::CURRENT_TIMESTAMP
    DateTime :updated_at, default: Sequel::CURRENT_TIMESTAMP
  end
end


class Task < Sequel::Model(:tasks); end


# RUTAS 


# Ruta principal
get '/' do
  content_type :json
  { message: "TaskMind Backend is running" }.to_json
end

# Listar todas las tareas
get '/tasks' do
  content_type :json

  
  tasks = Task.dataset

  if params['completed']
    completed_flag = params['completed'] == 'true'
    tasks = tasks.where(completed: completed_flag)
  end

  tasks.all.map(&:values).to_json
end

# Obtener una tarea por ID
get '/tasks/:id' do
  content_type :json
  task = Task[params[:id].to_i]

  if task
    task.values.to_json
  else
    status 404
    { error: "Task not found" }.to_json
  end
end

# Crear una nueva tarea
post '/tasks' do
  content_type :json
  data = JSON.parse(request.body.read)

  # Validación: el título es obligatorio
  if data["title"].nil? || data["title"].strip.empty?
    status 400
    return { error: "Title is required" }.to_json
  end

  task = Task.create(
    title: data["title"].strip,
    description: data["description"]
  )

  task.values.to_json
end

# Actualizar una tarea
put '/tasks/:id' do
  content_type :json
  task = Task[params[:id].to_i]

  if task
    data = JSON.parse(request.body.read)

    # Validación de campo completed
    if data.key?("completed") && ![true, false].include?(data["completed"])
      status 400
      return { error: "Completed must be true or false" }.to_json
    end

    task.update(
      title: data["title"]&.strip || task.title,
      description: data["description"] || task.description,
      completed: data.key?("completed") ? data["completed"] : task.completed,
      updated_at: Time.now
    )

    task.values.to_json
  else
    status 404
    { error: "Task not found" }.to_json
  end
end

# Eliminar una tarea
delete '/tasks/:id' do
  content_type :json
  task = Task[params[:id].to_i]

  if task
    task.delete
    { message: "Task deleted successfully" }.to_json
  else
    status 404
    { error: "Task not found" }.to_json
  end
end
