from sqlalchemy import Column,Integer,Boolean,String
from db import Base
from sqlalchemy.orm import relationship


class Parbu_sir(Base):
    __tablename__="Emails"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password = Column(String(255), nullable=False)
    name=Column(String(200),nullable=False)
    
    