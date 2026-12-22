import math,numpy as np,sys
lat0,lon0=28.45128,77.09869;R=6378137.0;kx=math.pi/180*R*math.cos(math.radians(lat0));ky=math.pi/180*R
u=(-75,-253);L=math.hypot(*u);u=(u[0]/L,u[1]/L);v=(-u[1],u[0])
if v[0]<0:v=(-v[0],-v[1])
A=np.array([[v[0],v[1]],[-u[0],-u[1]]]);Ai=np.linalg.inv(A)
def ll(x,z): e,s=Ai@np.array([x,z]); return round(lat0-s/ky,6), round(lon0+e/kx,6)
def hd(dx,dz):  # frame direction -> compass heading
    e,s=Ai@np.array([dx,dz]); return round((math.degrees(math.atan2(e,-s)))%360)
