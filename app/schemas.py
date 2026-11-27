from pydantic import BaseModel
from datetime import datetime
from typing import Optional

# ----- LOGIN LDAP-----

class LoginRequest(BaseModel):
    username: str
    password: str

class LoginInternoRequest(BaseModel):
    username: str
    password: str

class LoginExternoRequest(BaseModel):
    email: str

class UserBase(BaseModel):
    id: int
    username: str
    full_name: Optional[str] = None
    class Config:
        from_attributes = True

# ----- LOGIN LOCAL -----

class UsuarioInternoConfig(BaseModel):
    username: str
    expiration_date: Optional[datetime] = None
    is_admin: Optional[bool] = None
    is_active: Optional[bool] = None

# ----- AGENDAMENTO -----
class ScheduleCreate(BaseModel):
    equipment_id: int
    user_id: int
    start_time: datetime
    end_time: datetime
    observacao: Optional[str] = None

class ScheduleUpdate(BaseModel):
    start_time: datetime
    end_time: datetime
    observacao: Optional[str] = None

    class Config:
        from_attributes = True

class ScheduleResponse(ScheduleCreate):
    id: int
    status: str

    class Config:
        from_attributes = True

# ----- EQUIPAMENTO -----
class EquipmentBase(BaseModel):
    id: int
    name: str
    class Config:
        from_attributes = True

class EquipamentoCreate(BaseModel):
    name: str
    responsible_id: Optional[int] = None
    options: Optional[list[str]] = None

class EquipamentoUpdate(BaseModel):
    name: str
    responsible_id: Optional[int] = None

class MaintenanceCreate(BaseModel):
    equipment_id: int
    start_time: datetime
    end_time: datetime
    description: Optional[str] = None
    create_user: int

class MaintenanceResponse(BaseModel):
    id: int
    description: str
    start_time: datetime
    end_time: datetime
    # injetando schema do equipamento completo
    equipment: EquipmentBase 

    class Config:
        from_attributes = True

# ----- ADMIN -----
class PermissionResponse(BaseModel):
    id: int
    status: str
    granted_at: datetime
    expiration_date: Optional[datetime] = None
    # Aqui está o segredo: incluímos os modelos acima
    user: UserBase 
    equipment: EquipmentBase

    class Config:
        from_attributes = True

class DateUpdate(BaseModel):
    expiration_date: datetime

class AtribuirResponsavel(BaseModel):
    equipment_id: int
    user_id: int

class UsuarioExternoConfig(BaseModel):
    email: str
    expiration_date: datetime

# ----- SISTEMA DE AVISOS -----
class AnnouncementUpdate(BaseModel):
    title: str
    message: str
    is_active: bool
    show_on_login: bool
    show_on_dashboard: bool