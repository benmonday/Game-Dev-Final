let playerColliding = false
let playerGrounded = false
let playerAlive = true
let score = 0;
let highScore = 0;

class PlayerComponent extends Component {
    name = "PlayerComponent"
    speed = 60
    start() {

    }
    update() {
        let gravity = 80
        if (!playerAlive) {
            this.transform.x = this.transform.x
            gravity = 130
            if (this.transform.y > 120) {
                if (score > highScore) {
                    highScore = score
                }
                SceneManager.changeScene(2)
            }
        }
        this.transform.y += gravity * Time.deltaTime
        if (playerAlive) {
            this.transform.x += this.speed * Time.deltaTime
        }

        if (keysDown[" "] && playerAlive) {
            playerGrounded = false
            for (let i = 0; i < 100; i++) {
                this.transform.y -= 2 * Time.deltaTime
            }
        }
    }

}

// Camera Tracking
class MomentumBoundaryTrackerComponent extends Component {
    update() {
        if (!playerAlive) {
            return;
        }
      let playerGameObject = GameObject
        .getObjectByName("PlayerGameObject")
  
      let maxDifference = 10;
      let difference = playerGameObject.transform.x - this.transform.x;
  
      if (difference > maxDifference) {
        this.transform.x += .1 * (difference - maxDifference)
      }
      else if (difference < -maxDifference) {
        this.transform.x += .1 * (difference + maxDifference)
      }

    }
  }

  class StartController extends Component {
    start() {
        playerAlive = true
        playerColliding = false
        score = 0
        Time.reset()
    }
    update() {
        if (keysDown[" "]) {
            SceneManager.changeScene(1)
            Time.reset()
        }

    }

}

  class ControllerComponent extends Component {
    start() {
        Camera.main.fillStyle = "CornflowerBlue"
    }

    update() {
        let tracker = GameObject.getObjectByName("MomentumBoundaryTrackerGameObject")
        Camera.main.transform.x = tracker.transform.x
        let pointsText = GameObject.getObjectByName("PointsGameObject")

        // Check for collisions
        let player = GameObject.getObjectByName("PlayerGameObject")
        for (let i = 0; i < 500; i++) {
            let groundCollider = GameObject.getObjectByName("Ground" + i)
            if (Collision.handle(player, groundCollider)) {
                playerColliding = true
                playerAlive = false
                break
            } else {
                playerColliding = false
            }
        }
        score = Math.round(Time.time)
        if (playerAlive) {
            pointsText.transform.x += 60 * Time.deltaTime
        }
        if (player.transform.x % 30 == 0) {
          let xpos = Math.random() * ((player.transform.x + 250) - (player.transform.x + 150)) + (player.transform.x + 150)
          let ypos = Math.random() * (80 - (-100)) + (-100)
          SceneManager.getActiveScene().addGameObject(new CloudGameObject(), new Vector2(xpos + 200, ypos), new Vector2(70, 40))
        }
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

  class PointsComponent extends Component {
    name = "PointsComponent"
    start() {
        score = 0
    }
    update() {
        this.parent.getComponent("Text").string = "Score: " + score;
    }
  }

  class CloudComponent extends Component {
    update() {
      this.transform.x -= 20 * Time.deltaTime
      if (this.transform.x < -200) {
        this.parent.destroy()
      }
    }
  }

  class CloudGameObject extends GameObject {
    constructor(){
      super("CloudGameObject")
    }
    start() {
      this.layer = -1
      this.addComponent(new Rectangle())
      this.addComponent(new CloudComponent())
    }
  }

  class StartScene extends Scene {
    constructor() {
        super("CornflowerBlue")
    }
    start() {
        // Fake Player
        this.addGameObject(new GameObject("StartPlayerGameObject")
            .addComponent(new Rectangle("FireBrick")),
            new Vector2(-40, 0),
            new Vector2(50, 50))
        // Eye 1
        this.addGameObject(new GameObject("StartPlayerEye1")
            .addComponent(new Rectangle("white")),
            new Vector2(-30, -10),
            new Vector2(10, 10))
        // Eye 2
        this.addGameObject(new GameObject("StartPlayerEye2")
        .addComponent(new Rectangle("black")),
        new Vector2(-30, -10),
        new Vector2(5 , 5))
        // Beak
        this.addGameObject(new GameObject("StartPlayerBeak1") 
            .addComponent(new Rectangle("yellow")),
            new Vector2(-15, 4),
            new Vector2(14 , 16))
        // Beak
        this.addGameObject(new GameObject("StartPlayerBeak2") 
        .addComponent(new Rectangle("black")),
        new Vector2(-15, 4),
        new Vector2(14 , 2))
        // Fake Ground
        this.addGameObject(new GameObject("StartGroundGameObject")
            .addComponent(new Rectangle("LimeGreen")),
            new Vector2(-50, 90),
            new Vector2(400, 80))
        // Fake Ground 2
        this.addGameObject(new GameObject("StartGroundGameObject")
            .addComponent(new Rectangle("Khaki")),
            new Vector2(-50, 115),
            new Vector2(400, 80))
        // Title
        this.addGameObject(new GameObject("TitleText")
            .addComponent(new Text("Flappy Cube Bird", "black")), 
            new Vector2(-85, -70))
        // Start Text
        this.addGameObject(new GameObject("StartText")
            .addComponent(new Text("Press 'Space' to Start!", "black")), 
            new Vector2(-100, -40),)
        // Wall 1
        this.addGameObject(new GameObject("Wall1")
        .addComponent(new Rectangle("LightSlateGray")),
        new Vector2(150, 12.5),
        new Vector2(100, 75))
        // Wall 2
        this.addGameObject(new GameObject("Wall1")
        .addComponent(new Rectangle("LightSlateGray")),
        new Vector2(150, -130),
        new Vector2(100, 75))
        // Controller
        this.addGameObject(new GameObject("StartGameController")
        .addComponent(new StartController()))
    }

  }
  
  class MainScene extends Scene {
    start() {
    // Player
    this.addGameObject(new GameObject("PlayerGameObject")
        .addComponent(new PlayerComponent())
        .addComponent(new Rectangle("FireBrick")),
        new Vector2(0, -30),
        new Vector2(15, 15))
    // Eye 1
    this.addGameObject(new GameObject("PlayerEye1")
        .addComponent(new PlayerComponent())
        .addComponent(new Rectangle("white")),
        new Vector2(2, -32),
        new Vector2(4, 4))
    // Eye 2
    this.addGameObject(new GameObject("PlayerEye2")
        .addComponent(new PlayerComponent())
        .addComponent(new Rectangle("black")),
        new Vector2(2, -32),
        new Vector2(2 , 2 ))
    // Beak
    this.addGameObject(new GameObject("PlayerBeak1")
        .addComponent(new PlayerComponent())
        .addComponent(new Rectangle("yellow")),
        new Vector2(7.5, -27.5),
        new Vector2(4 , 5))
    // Beak
    this.addGameObject(new GameObject("PlayerBeak1")
        .addComponent(new PlayerComponent())
        .addComponent(new Rectangle("black")),
        new Vector2(7.5, -27.5),
        new Vector2(4 , 1))

    // Controller 
    this.addGameObject(new GameObject("ControllerGameObject")
        .addComponent(new ControllerComponent()))
    // The camera
    this.addGameObject(new GameObject("MomentumBoundaryTrackerGameObject")
        .addComponent(new MomentumBoundaryTrackerComponent()))
    // Walls
    let distance = 100
    for (let i = 4; i < 500; i = i + 2) {
        let rand = Math.random() * (210 - 115) + 115
        // Wall 1 max 210
        this.addGameObject(new GameObject("Ground" + i)
        .addComponent(new Rectangle("LightSlateGray")),
        new Vector2(distance, rand),
        new Vector2(30, 300))
        // Wall 2 min -230
        this.addGameObject(new GameObject("Ground" + (i + 1))
        .addComponent(new Rectangle("LightSlateGray")),
        new Vector2(distance, rand - 355),
        new Vector2(30, 300))
        distance += 120
    }
    // Floor
    this.addGameObject(new GameObject("Ground0")
        .addComponent(new Rectangle("LimeGreen")),
        new Vector2(300, 80),
        new Vector2(100000, 10))
    this.addGameObject(new GameObject("Ground1")
        .addComponent(new Rectangle("Khaki")),
        new Vector2(300, 95),
        new Vector2(100000, 20))
    // Ceiling
    this.addGameObject(new GameObject("Ground2")
        .addComponent(new Rectangle("LimeGreen")),
        new Vector2(300, -95),
        new Vector2(100000, 5))
    this.addGameObject(new GameObject("Ground3")
        .addComponent(new Rectangle("Khaki")),
        new Vector2(300, -107),
        new Vector2(100000, 20))
    this.addGameObject(new GameObject("PointsGameObject")
        .addComponent(new PointsComponent())
        .addComponent(new Text("Score: 0", "black", "10px Arial")),
        new Vector2(-170, -70))
    }
    
  }

  class EndScene extends Scene {
    constructor() {
        super("CornflowerBlue")
    }
    start() {
        // Fake Player
        this.addGameObject(new GameObject("EndPlayerGameObject")
            .addComponent(new Rectangle("FireBrick")),
            new Vector2(50, 25),
            new Vector2(50, 50))
        // Eye 1
        this.addGameObject(new GameObject("EndPlayerEye1")
            .addComponent(new Rectangle("white")),
            new Vector2(60, 15),
            new Vector2(10, 10))
        // Eye 2
        this.addGameObject(new GameObject("EndPlayerEye2")
        .addComponent(new Rectangle("black")),
        new Vector2(60, 15),
        new Vector2(5 , 5))
        // Beak
        this.addGameObject(new GameObject("EndPlayerBeak1") 
            .addComponent(new Rectangle("yellow")),
            new Vector2(75, 29),
            new Vector2(14 , 16))
        // Beak
        this.addGameObject(new GameObject("EndPlayerBeak2") 
            .addComponent(new Rectangle("black")),
            new Vector2(75, 29),
            new Vector2(14 , 2))
        // Tear
        this.addGameObject(new GameObject("EndPlayerTear") 
            .addComponent(new Circle("MediumTurquoise")),
            new Vector2(55, 22),
            new Vector2(3 , 3))
        // Fake Ground
        this.addGameObject(new GameObject("EndGroundGameObject")
            .addComponent(new Rectangle("LimeGreen")),
            new Vector2(-50, 90),
            new Vector2(400, 80))
        // Fake Ground 2
        this.addGameObject(new GameObject("EndGroundGameObject")
            .addComponent(new Rectangle("Khaki")),
            new Vector2(-50, 115),
            new Vector2(400, 80))
        // Game Over Text
        this.addGameObject(new GameObject("GameOverText")
            .addComponent(new Text("Game Over!", "red")), 
            new Vector2(-50, -70))
        // Play Again Text
        this.addGameObject(new GameObject("PlayAgainText")
            .addComponent(new Text("Press 'Space' to play again!", "black")), 
            new Vector2(-120, -40))
        // Score Text
        this.addGameObject(new GameObject("ScoreText")
            .addComponent(new Text("Your Score: " + score, "black", "15px Arial")), 
            new Vector2(-120, -10))
        // High Score Text
        this.addGameObject(new GameObject("HighScoreText")
            .addComponent(new Text("High Score: " + highScore, "red", "15px Arial")), 
            new Vector2(-120, 10))
        // Controller
        this.addGameObject(new GameObject("StartGameController")
        .addComponent(new StartController()))

    }

  }
  let startScene = new StartScene()
  let mainScene = new MainScene()
  let endScene = new EndScene()

  export default window.allScenes = [startScene, mainScene, endScene]