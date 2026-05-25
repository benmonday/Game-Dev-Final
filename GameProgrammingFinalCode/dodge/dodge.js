class PlayerComponent extends Component {
    name = "PlayerComponent"
    speed = 50
    lives = 3
    start() {

    }
    die() {
        console.log("I'm dead!")
        SceneManager.changeScene(2)
    }
    update() {
        // Movement and fake collision since I cant figure out directional collision stuff
        if (keysDown["ArrowUp"] && this.transform.y > -43) {
            this.transform.y -= this.speed * Time.deltaTime
        }
        if (keysDown["ArrowDown"] && this.transform.y < 43) {
            this.transform.y += this.speed * Time.deltaTime
        }
        if (keysDown["ArrowLeft"] && this.transform.x > -43) {
            this.transform.x -= this.speed * Time.deltaTime
        }
        if (keysDown["ArrowRight"] && this.transform.x < 43) {
            this.transform.x += this.speed * Time.deltaTime
        }
    }
}

class StartController extends Component {
    start() {
        Time.reset()
    }
    update() {
        if (keysDown["Enter"]) {
            SceneManager.changeScene(1)
            Time.reset()
        }
    }
}

class DeadController extends Component {
    start() {
        Time.reset()
    }
    update() {
        if (keysDown["r"]) {
            SceneManager.changeScene(0)
            Time.reset()
        }
    }
}

class ControllerComponent extends Component {
    start() {
        GameObject.getObjectByName("PlayerGameObject").getComponent("PlayerComponent").lives = 3
    }
    update() {
        let player = GameObject.getObjectByName("PlayerGameObject")
        if (Math.random() > .90) {
            let xpos = Math.random() * (45 - (-45)) + (-45)
            SceneManager.getActiveScene().addGameObject(new MovingWallGameObject(), new Vector2(xpos, -75), new Vector2(4, 4))
        }

        if (Math.round(Time.time) == 60) {
            SceneManager.changeScene(3)
        }
    }
}

class MovingWallComponent extends Component
{
    update() {
        let player = GameObject.getObjectByName("PlayerGameObject")
        this.transform.y += 50 * Time.deltaTime
        if (this.transform.y > 200) {
            this.parent.destroy()
        }
        if (Collision.handle(player, this.parent)) {
            this.parent.destroy()
            if (player.getComponent("PlayerComponent").lives > 1) {
                player.getComponent("PlayerComponent").lives--
            } else {
                player.getComponent("PlayerComponent").die()
            }
        }
    }
}

class MovingWallGameObject extends GameObject {
    constructor(){
        super("MovingWallGameObject")
    }
    start() {
        this.layer = -1
        this.addComponent(new Rectangle("DodgerBlue"))
        this.addComponent(new MovingWallComponent)
    }
}

class Collision {
    //The types of components we are expecting
    static componentNames = [
        "Rectangle",
        "Circle",
        "Point"
      ]
      /**
       * 
       * @param {GameObject} one The first game object
       * @param {GameObject} two The second game object
       * @returns True if the game objects are in collision. False otherwise
       */
      static handle(one, two) {
        //Figure out the kind of collision we are resolving
        let typeOne = "None";
        let typeTwo = "None";
        let componentOne;
        let componentTwo;
    
        for (let name of Collision.componentNames) {
          componentOne = one.getComponent(name);
          if (componentOne) {
            typeOne = name;
            break;
          }
        }
        if (typeOne == "None") {
          return;
        }
    
        for (let name of Collision.componentNames) {
          componentTwo = two.getComponent(name);
          if (componentTwo) {
            typeTwo = name;
            break;
          }
        }
        if (typeTwo == "None") {
          return;
        }
    
        //Based on the types, call the appropriate function
        
        if (typeOne == "Point" && typeTwo == "Point") {
          return false;
        }
        if (typeOne == "Point" && typeTwo == "Circle") {
          return Collision.handlePointCircle(componentOne, componentTwo);
        }
        if (typeOne == "Point" && typeTwo == "Rectangle") {
          return Collision.handlePointRect(componentOne, componentTwo);
        }
        if (typeOne == "Circle" && typeTwo == "Point") {
          //Flip the arguments
          return Collision.handlePointCircle(componentTwo, componentOne);
        }
        if (typeOne == "Circle" && typeTwo == "Circle") {
          return Collision.handleCircleCircle(componentOne, componentTwo);
        }
        if (typeOne == "Circle" && typeTwo == "Rectangle") {
          return Collision.handleCircleRect(componentOne, componentTwo);
        }
        if (typeOne == "Rectangle" && typeTwo == "Point") {
          //Flip the arguments
          return Collision.handlePointRect(componentTwo, componentOne);
        }
        if (typeOne == "Rectangle" && typeTwo == "Circle") {
          //Flip the arguments
          return Collision.handleCircleRect(componentTwo, componentOne);
        }
        if (typeOne == "Rectangle" && typeTwo == "Rectangle") {
          return Collision.handleRectRect(componentOne, componentTwo);
        }
      }
      static handlePointCircle(one, two) {
        let distance = Math.sqrt((one.transform.x - two.transform.x) ** 2 + (one.transform.y - two.transform.y) ** 2)
        return distance <= two.transform.sx;
      }
      static handlePointRect(one, two) {
        let x = one.transform.x;
        let y = one.transform.y;
        let left = two.transform.x - two.transform.sx / 2;
        let right = two.transform.x + two.transform.sx / 2;
        let bottom = two.transform.y - two.transform.sy / 2;
        let top = two.transform.y + two.transform.sy / 2;
    
        return x > left && x < right && y > bottom && y < top;
      }
      static handleCircleCircle(one, two) {
        let distance = Math.sqrt((one.transform.x - two.transform.x) ** 2 + (one.transform.y - two.transform.y) ** 2)
        return distance <= one.transform.sx + two.transform.sx;
      }
      static handleCircleRect(one, two) {
    
        let lineBetweenCenters = { AB: null, C: null, distance:0 };
        let centerCircle = new Vector2(one.transform.x, one.transform.y);
        let centerRectangle = new Vector2(two.transform.x, two.transform.y);
        lineBetweenCenters.AB = centerCircle.minus(centerRectangle).normalize();
      
        lineBetweenCenters.C = -lineBetweenCenters.AB.dot(centerCircle)
        lineBetweenCenters.distance = centerCircle.minus(centerRectangle).length();
    
        let r1 = centerCircle.add(lineBetweenCenters.AB.scale(one.transform.sx))
        let r2 = centerCircle.add(lineBetweenCenters.AB.scale(-one.transform.sx))
    
        let corner1 = new Vector2(two.transform.sx/2, two.transform.sy/2);
        let corner2 = new Vector2(-two.transform.sx/2, two.transform.sy/2);
        let corner3 = new Vector2(-two.transform.sx/2, -two.transform.sy/2);
        let corner4 = new Vector2(two.transform.sx/2, -two.transform.sy/2);
    
        let dot1 = corner1.dot(lineBetweenCenters.AB)+lineBetweenCenters.distance
        let dot2 = corner2.dot(lineBetweenCenters.AB)+lineBetweenCenters.distance
        let dot3 = corner3.dot(lineBetweenCenters.AB)+lineBetweenCenters.distance
        let dot4 = corner4.dot(lineBetweenCenters.AB)+lineBetweenCenters.distance
        let dots = [dot1,dot2, dot3, dot4];
        let rs = [one.transform.sx, -one.transform.sx];
        for(let dot of dots){
          if(dot < one.transform.sx)
          return true
        }
        return false;
  
      }
      static handleRectRect(one, two) {
        let left1 = one.transform.x - one.transform.sx / 2;
        let right1 = one.transform.x + one.transform.sx / 2;
        let bottom1 = one.transform.y - one.transform.sy / 2
        let top1 = one.transform.y + one.transform.sy / 2
    
        let left2 = two.transform.x - two.transform.sx / 2;
        let right2 = two.transform.x + two.transform.sx / 2;
        let bottom2 = two.transform.y - two.transform.sy / 2
        let top2 = two.transform.y + two.transform.sy / 2
        
        /*// Collsion on the bottom of the player
        if (bottom1 >= top2 && ground2 <= bottom1) {
          console.log("colliding type bottom")
          return true
        } 
        // Collision on the top of the player
        else if (top1 <= bottom2 && bottom2 >= top1) {
          console.log("colliding type top")
          return true
        } 
        // Collision on the left of the player
        else if (left1 <= right2 && right2 >= left1 && !(bottom1 <= top2 || top1 >= bottom2)) {
          console.log("colliding type left")
          return true
        } 
        // Collision on the right of the player
        else if (right1 >= left2 && left2 <= right1 && !(bottom1 <= top2 || top1 >= bottom2)) {
          console.log("colliding type right")
          return true
        }
        else {
          return false
        }*/ 
    
        return !(left1 > right2 || left2 > right1
          || right1 < left2 || right2 < left1
          || bottom1 > top2 || bottom2 > top1
          || top1 < bottom2 || top2 < bottom1)
    
      }
}

class TimerComponent extends Component {
    name = "PointsComponent"
    start() {
    }
    update() {
        this.parent.getComponent("Text").string = "Time: " + (60 - Math.round(Time.time))
    }
}

class LivesComponent extends Component {
    name = "LivesComponent"
    player = GameObject.getObjectByName("PlayerGameObject")
    start() {
        
    }
    update() {
        this.parent.getComponent("Text").string = "Lives: " + this.player.getComponent("PlayerComponent").lives
    }
  }



class StartScene extends Scene {
    constructor() {
        super("DarkGrey")
    }
    start() {
        // Title Text
        this.addGameObject(new GameObject("TitleText")
            .addComponent(new Text("Dodge the Rain", "Gold", "40px Arial sans")), 
            new Vector2(-125, -50))
        // Instruction Text
        this.addGameObject(new GameObject("InstructionText")
            .addComponent(new Text("Use the arrow keys to dodge the rain.", "black", "15px Arial sans")), 
            new Vector2(-110, 0),)
        // Start Text
        this.addGameObject(new GameObject("StartText")
            .addComponent(new Text("Press 'Enter' to Start!", "black", "15px Arial sans")), 
            new Vector2(-65, 35),)
        // Controller
        this.addGameObject(new GameObject("StartGameController")
            .addComponent(new StartController()))
    }
}

class MainScene extends Scene {
    constructor() {
        super("DarkGrey")
    }
    start() {
    // Player
    this.addGameObject(new GameObject("PlayerGameObject")
        .addComponent(new PlayerComponent())
        .addComponent(new Rectangle("Red")),
        new Vector2(0, 0),
        new Vector2(8, 8))
    // Box Walls
    this.addGameObject(new GameObject("Wall0")
        .addComponent(new Rectangle("Black")),
        new Vector2(0, -50),
        new Vector2(105, 5))
    this.addGameObject(new GameObject("Wall1")
        .addComponent(new Rectangle("Black")),
        new Vector2(0, 50),
        new Vector2(105, 5))
    this.addGameObject(new GameObject("Wall2")
        .addComponent(new Rectangle("Black")),
        new Vector2(-50, 0),
        new Vector2(5, 100))
    this.addGameObject(new GameObject("Wall3")
        .addComponent(new Rectangle("Black")),
        new Vector2(50, 0),
        new Vector2(5, 100))
    // Controller
    this.addGameObject(new GameObject("ControllerGameObject")
        .addComponent(new ControllerComponent()))
    // Lives
    this.addGameObject(new GameObject("LivesGameObject")
        .addComponent(new LivesComponent())
        .addComponent(new Text("Lives: 3", "Gold", "10px Arial sans")),
        new Vector2(-105, -30))
    // Timer
    this.addGameObject(new GameObject("TimerGameObject")
        .addComponent(new TimerComponent())
        .addComponent(new Text("Time: 60", "Gold", "10px Arial sans")),
        new Vector2(-105, -10))
    // Cloud
    this.addGameObject(new GameObject("Cloud")
        .addComponent(new Circle("DimGrey")),
        new Vector2(-40, -80),
        new Vector2(15, 5))
    this.addGameObject(new GameObject("Cloud")
        .addComponent(new Circle("DimGrey")),
        new Vector2(40, -80),
        new Vector2(15, 5))
    this.addGameObject(new GameObject("Cloud")
        .addComponent(new Circle("DimGrey")),
        new Vector2(-20, -85),
        new Vector2(15, 5))
    this.addGameObject(new GameObject("Cloud")
        .addComponent(new Circle("DimGrey")),
        new Vector2(0, -82),
        new Vector2(15, 5))
    this.addGameObject(new GameObject("Cloud")
        .addComponent(new Circle("DimGrey")),
        new Vector2(0, -88),
        new Vector2(15, 5))
    this.addGameObject(new GameObject("Cloud")
        .addComponent(new Circle("DimGrey")),
        new Vector2(18, -85),
        new Vector2(15, 5))
    }

}

class DeadScene extends Scene {
    constructor() {
        super("DarkGrey")
    }
    start() {
        // Game Over Text
        this.addGameObject(new GameObject("GameOverText")
            .addComponent(new Text("Game Over!", "Red", "50px Arial sans")), 
            new Vector2(-125, -20))
        // Restart Text
        this.addGameObject(new GameObject("StartText")
            .addComponent(new Text("Press 'r' to return to the main menu.", "black", "15px Arial sans")), 
            new Vector2(-100, 30),)
        // Controller
        this.addGameObject(new GameObject("EndGameController")
            .addComponent(new DeadController()))
    }

}

class WinScene extends Scene {
    constructor() {
        super("DeepSkyBlue")
    }
    start() {
        // Win Text
        this.addGameObject(new GameObject("WinText")
            .addComponent(new Text("You Win!", "yellow", "50px Arial sans")), 
            new Vector2(-100, -20))
        // Restart Text
        this.addGameObject(new GameObject("StartText")
            .addComponent(new Text("Press 'r' to return to the main menu.", "black", "15px Arial sans")), 
            new Vector2(-100, 30),)
        // Controller
        this.addGameObject(new GameObject("EndGameController")
            .addComponent(new DeadController()))
    }

}

let startScene = new StartScene()
let mainScene = new MainScene()
let deadScene = new DeadScene()
let winScene = new WinScene()

export default window.allScenes = [startScene, mainScene, deadScene, winScene]