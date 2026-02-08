import { Injectable } from '@angular/core';
import { StorageService } from './storage.service';
import { User } from '../models/app.models';
@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly CURRENT_USER_KEY='currentUser';
  


  constructor(private storageService:StorageService) {
    this.initializeUser();
   }

   private initializeUser():void{
    if(!this.getCurrentUser()){
      const defaultUser:User={
        id:'user-1',
        name:'John Doe',
        email:'john.doe@example.com',
        team:'Engineering'
    };
    this.storageService.set(this.CURRENT_USER_KEY,defaultUser)
    }
  }
  
  getCurrentUser():User | null{
    return this.storageService.get<User>(this.CURRENT_USER_KEY);
  }
  setCurrentUser(user:User):void
{
    this.storageService.set(this.CURRENT_USER_KEY,user);
}  
  }
