from backend import main
import traceback

try:
    res = main.availability_check('airline','Test Airline Example')
    print('RESULT:', res)
except Exception as e:
    traceback.print_exc()
